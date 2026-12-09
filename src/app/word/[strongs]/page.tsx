import Link from 'next/link';
import { scriptLang } from '@/lib/lang';
import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { getBookById } from '@/lib/bible-books';
import WordRelationships from '@/components/WordRelationships';
import { getKjvRenderings, getOccurrences, leadingSense } from '@/lib/strongs';
import type { Metadata } from 'next';
import { pageMetadata, snippet } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import { breadcrumbs, wordData } from '@/lib/structured-data';

interface StrongsEntry {
  id: string;
  original: string;
  transliteration: string;
  pronunciation: string | null;
  definition: string;
  kjv_usage: string | null;
  derivation: string | null;
  language: string;
}

const PAGE_SIZE = 100;

interface Props {
  params: Promise<{ strongs: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { strongs } = await props.params;
  const { page } = await props.searchParams;
  const entry = getDb().prepare('SELECT * FROM strongs WHERE id = ?').get(strongs) as StrongsEntry | undefined;
  if (!entry) return { title: 'Word not found' };
  const language = entry.language === 'hebrew' ? 'Hebrew' : 'Greek';
  const n = Math.max(parseInt(page || '1') || 1, 1);
  return pageMetadata({
    title: `${entry.id} ${entry.original} (${entry.transliteration}) — ${language} Meaning${n > 1 ? `, page ${n}` : ''}`,
    description: snippet(`${entry.transliteration} (${entry.original}), Strong's ${entry.id}: ${leadingSense(entry.definition, entry.derivation)}${entry.kjv_usage ? `. KJV: ${entry.kjv_usage}` : ''}`),
    // Later pages of occurrences are their own canonical, as each lists different verses
    path: n > 1 ? `/word/${entry.id}?page=${n}` : `/word/${entry.id}`,
    image: false,
  });
}

export default async function WordPage(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const db = getDb();
  
  const entry = db.prepare('SELECT * FROM strongs WHERE id = ?').get(params.strongs) as StrongsEntry | undefined;
  
  if (!entry) notFound();

  const page = Math.max(parseInt(searchParams.page || '1') || 1, 1);
  const { totalWords, totalVerses, occurrences } = getOccurrences(db, params.strongs, {
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  const pages = Math.ceil(totalVerses / PAGE_SIZE);
  const renderings = getKjvRenderings(db, params.strongs, 12);
  const language = entry.language === 'hebrew' ? 'Hebrew' : 'Greek';

  // Neighbouring entries for browsing
  const prefix = params.strongs[0];
  const num = parseInt(params.strongs.slice(1));
  const neighbour = (dir: 1 | -1) => db.prepare(`
    SELECT id, transliteration FROM strongs
    WHERE id LIKE ? AND CAST(SUBSTR(id, 2) AS INTEGER) ${dir === 1 ? '>' : '<'} ?
    ORDER BY CAST(SUBSTR(id, 2) AS INTEGER) ${dir === 1 ? 'ASC' : 'DESC'} LIMIT 1
  `).get(`${prefix}%`, num) as { id: string; transliteration: string } | undefined;
  const prev = neighbour(-1);
  const next = neighbour(1);

  return (
    <>
      <main className="flex-1 p-4 lg:p-8 max-w-5xl">
        <JsonLd data={[wordData({ ...entry, definition: leadingSense(entry.definition, entry.derivation) }), breadcrumbs([['Concordance', '/concordance'], [`${entry.id} ${entry.transliteration}`, page > 1 ? `/word/${entry.id}?page=${page}` : `/word/${entry.id}`]])]} />

        {/* Main Entry */}
        <div className="bg-parchment-900/70 rounded-2xl p-8 mb-8 text-center">
          <div className="text-6xl mb-4 font-serif" {...scriptLang(entry.original)}>{entry.original}</div>
          <h1 className="text-2xl font-bold text-gold-400 mb-1">{entry.transliteration}</h1>
          {entry.pronunciation && <p className="text-sm text-parchment-400 italic mb-1">{entry.pronunciation}</p>}
          <p className="text-sm text-parchment-500 mb-4">
            {entry.id} · {entry.language === 'hebrew' ? 'Hebrew (Old Testament)' : 'Greek (New Testament)'}
          </p>
          <p className="text-lg text-parchment-200 max-w-2xl mx-auto leading-relaxed font-serif">
            {entry.definition}
          </p>
          {entry.derivation && <p className="text-sm text-parchment-500 mt-3">{entry.derivation}</p>}
          {entry.kjv_usage && (
            <p className="text-sm text-parchment-400 mt-2"><span className="text-parchment-500">KJV usage:</span> {entry.kjv_usage}</p>
          )}
        </div>

        {/* A one-paragraph answer to "what does this word mean?", for readers and answer engines alike */}
        <p className="mb-8 text-parchment-300 leading-relaxed max-w-3xl">
          <strong className="text-parchment-100">{entry.transliteration}</strong> (<span {...scriptLang(entry.original)}>{entry.original}</span>, Strong&apos;s {entry.id}) is
          a {language} word meaning “{leadingSense(entry.definition, entry.derivation).split(/;\s*/)[0].replace(/\.$/, '')}”.
          {totalWords > 0 && <> In the King James Version it occurs {totalWords} {totalWords === 1 ? 'time' : 'times'} in {totalVerses} {totalVerses === 1 ? 'verse' : 'verses'}{renderings[0] && <>, most often translated “{renderings[0].word}”</>}.</>}
        </p>

        {renderings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-parchment-200 mb-4">How is {entry.transliteration} translated in the KJV?</h2>
            <div className="flex flex-wrap gap-2">
              {renderings.map(r => (
                <span key={r.word} className="text-sm px-3 py-1 rounded-full bg-parchment-900/70 text-parchment-300">
                  {r.word} <span className="text-parchment-500">{r.count}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Occurrences */}
        {occurrences.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-parchment-200 mb-4">
              {totalWords} occurrences in {totalVerses} verses
              {pages > 1 && <span className="text-sm text-parchment-500 font-normal"> · page {page} of {pages}</span>}
            </h2>
            <div className="space-y-2">
              {occurrences.map((o, i) => {
                const bookInfo = getBookById(o.book);
                const slug = bookInfo?.name.toLowerCase().replace(/ /g, '-');
                return (
                  <Link
                    key={i}
                    href={`/reader/${slug}/${o.chapter}#v${o.verse}`}
                    className="block p-4 rounded-xl bg-parchment-900/70 hover:bg-parchment-900 transition-all"
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-semibold text-gold-400">
                        {bookInfo?.name} {o.chapter}:{o.verse}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-sm bg-parchment-800 text-parchment-400">
                        &ldquo;{o.word}&rdquo;
                      </span>
                    </div>
                    <p className="text-sm text-parchment-300 font-serif line-clamp-2">{o.text}</p>
                  </Link>
                );
              })}
            </div>
            {pages > 1 && (
              <div className="flex justify-between mt-4 text-sm">
                {page > 1 ? <Link href={`/word/${entry.id}?page=${page - 1}`} className="text-gold-400 hover:text-gold-300">← Previous {PAGE_SIZE}</Link> : <span />}
                {page < pages && <Link href={`/word/${entry.id}?page=${page + 1}`} className="text-gold-400 hover:text-gold-300">Next {PAGE_SIZE} →</Link>}
              </div>
            )}
          </div>
        )}

        {/* Word Relationships */}
        <div className="mb-8">
          <WordRelationships strongsId={params.strongs} />
        </div>

        {/* Browse neighbouring entries */}
        <div className="flex justify-between text-sm">
          {prev ? <Link href={`/word/${prev.id}`} className="text-gold-400 hover:text-gold-300">← {prev.id} {prev.transliteration}</Link> : <span />}
          <Link href="/concordance" className="text-parchment-400 hover:text-gold-400">Browse concordance</Link>
          {next ? <Link href={`/word/${next.id}`} className="text-gold-400 hover:text-gold-300">{next.id} {next.transliteration} →</Link> : <span />}
        </div>
      </main>
    </>
  );
}
