import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getBookBySlug, type BookInfo } from '@/lib/bible-books';
import { getDb } from '@/lib/db';
import { scriptLang } from '@/lib/lang';
import { chapterPath, pageMetadata, snippet, versePath } from '@/lib/site';
import { breadcrumbs, verseData } from '@/lib/structured-data';
import { slugOf } from '@/lib/text-library';
import { getVerseStudy } from '@/lib/verse-study';
import JsonLd from '@/components/JsonLd';

interface Props { params: Promise<{ book: string; chapter: string; verse: string }> }

// The texts never change while the site runs: each verse page is rendered on its first visit, then served from cache.
export function generateStaticParams() {
  return [];
}

/** A Bible verse reference from the URL, or nothing for library works and malformed numbers. */
async function resolve(props: Props) {
  const { book, chapter, verse } = await props.params;
  const info = getBookBySlug(book);
  if (!info || info.testament === 'Library' || !/^\d+$/.test(chapter) || !/^\d+$/.test(verse)) return null;
  const study = getVerseStudy(getDb(), info.id, Number(chapter), Number(verse));
  return study && { book: info as BookInfo, chapter: Number(chapter), verse: Number(verse), study };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await resolve(props);
  if (!found) return { title: 'Verse not found' };
  const { book, chapter, verse, study } = found;
  const ref = `${book.name} ${chapter}:${verse}`;
  return pageMetadata({
    title: `${ref} KJV — Meaning in ${book.testament === 'OT' ? 'Hebrew' : 'Greek'}, Word by Word`,
    description: snippet(`${ref}: “${study.text}” Each word with its ${book.testament === 'OT' ? 'Hebrew' : 'Greek'} original, Strong's number and meaning.`),
    path: versePath(book, chapter, verse),
    image: false,
  });
}

export default async function VersePage(props: Props) {
  const found = await resolve(props);
  if (!found) notFound();
  const { book, chapter, verse, study } = found;
  const ref = `${book.name} ${chapter}:${verse}`;
  const language = book.testament === 'OT' ? 'Hebrew' : 'Greek';
  const inContext = `${chapterPath(book, chapter)}#v${verse}`;
  const arrow = 'p-2 rounded-full text-parchment-500 hover:text-parchment-100 hover:bg-parchment-800/70 transition-colors';
  const heading = 'font-serif text-2xl font-semibold text-parchment-50 mt-12 mb-4';

  return (
    <main className="flex-1 px-4 py-6 lg:px-8 lg:py-10 max-w-3xl">
      <JsonLd data={[
        verseData({ book, chapter, verse, text: study.text }),
        breadcrumbs([['Books', '/reader'], [`${book.name} ${chapter}`, chapterPath(book, chapter)], [ref, versePath(book, chapter, verse)]]),
      ]} />
      <header className="text-center mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-parchment-500">{book.testament === 'OT' ? 'Old Testament' : 'New Testament'}</p>
        <div className="flex items-center justify-center gap-2 mt-1">
          {verse > 1 ? <Link href={versePath(book, chapter, verse - 1)} className={arrow} aria-label={`Previous: ${book.name} ${chapter}:${verse - 1}`}><ChevronLeft size={20} /></Link> : <span className="w-9" />}
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-parchment-50">{book.name} <span className="text-gold-400">{chapter}:{verse}</span></h1>
          {verse < study.lastVerse ? <Link href={versePath(book, chapter, verse + 1)} className={arrow} aria-label={`Next: ${book.name} ${chapter}:${verse + 1}`}><ChevronRight size={20} /></Link> : <span className="w-9" />}
        </div>
      </header>

      <blockquote className="bible-text text-xl text-parchment-100 border-l-2 border-gold-400 pl-4">
        <p>{study.text}</p>
        <footer className="mt-2 font-sans text-sm text-parchment-500">{ref}, King James Version</footer>
      </blockquote>
      <p className="mt-4 text-sm"><Link href={inContext} className="text-gold-400 hover:underline">Read {book.name} {chapter} in context →</Link></p>

      {study.words.some(w => w.entry) && (
        <section>
          <h2 className={heading}>What does {ref} say in the original {language}?</h2>
          <p className="text-parchment-400 mb-4">Each KJV phrase with the {language} word it translates, its Strong&apos;s number and dictionary meaning. Words in italics were added by the translators.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-parchment-500 border-b border-parchment-800">
                <tr><th scope="col" className="py-2 pr-4 font-medium">KJV</th><th scope="col" className="py-2 pr-4 font-medium">{language}</th><th scope="col" className="py-2 pr-4 font-medium">Strong&apos;s</th><th scope="col" className="py-2 font-medium">Meaning</th></tr>
              </thead>
              <tbody>
                {study.words.map((w, i) => (
                  <tr key={i} className="border-b border-parchment-900 align-top">
                    <td className={`py-2 pr-4 text-parchment-100 ${w.added ? 'italic' : ''}`}>{w.text}</td>
                    <td className="py-2 pr-4">{w.entry && <><span className="font-serif text-lg text-parchment-100" {...scriptLang(w.entry.original)}>{w.entry.original}</span> <span className="block text-xs text-parchment-400">{w.entry.transliteration}</span></>}</td>
                    <td className="py-2 pr-4">{w.entry && <Link href={`/word/${w.entry.id}`} className="text-gold-400 hover:underline">{w.entry.id}</Link>}</td>
                    <td className="py-2 text-parchment-300">{w.entry && snippet(w.entry.definition, 120)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {study.translations.length > 0 && (
        <section>
          <h2 className={heading}>{ref} in other translations</h2>
          <dl className="space-y-4">
            {study.translations.map(t => (
              <div key={t.id}>
                <dt className="text-xs font-semibold tracking-wider text-parchment-500"><Link href={`${chapterPath(book, chapter, t.id)}#v${verse}`} className="hover:text-gold-400">{t.id} · {t.name}</Link></dt>
                <dd className="bible-text text-parchment-200">{t.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {study.crossReferences.length > 0 && (
        <section>
          <h2 className={heading}>Cross-references for {ref}</h2>
          <ul className="space-y-3">
            {study.crossReferences.map(r => {
              const target = getBookBySlug(slugOf({ name: r.name })) as BookInfo;
              const label = `${r.name} ${r.chapter}:${r.start}${r.end > r.start ? `–${r.end}` : ''}`;
              return (
                <li key={label}>
                  <Link href={versePath(target, r.chapter, r.start)} className="text-sm font-semibold text-gold-400 hover:underline">{label}</Link>
                  <p className="bible-text text-parchment-300 text-sm">{r.text}{r.end > r.start ? ' …' : ''}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
