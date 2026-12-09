// Everything shown on a verse's own page: its words with their Hebrew or Greek originals, the verse in
// other English translations and its best-attested cross-references.
import type Database from 'better-sqlite3';
import { getBookById } from './bible-books';
import { leadingSense, primaryStrongs, type StrongsSummary, type VerseToken } from './strongs';
import { TRANSLATIONS } from './translations';

export interface VerseWord { text: string; added: boolean; entry?: StrongsSummary }

// English Bibles aligned to the KJV's verse numbers; the others use their own references.
const ENGLISH = TRANSLATIONS.filter(t => !t.nativeReferences && (!t.language || t.language === 'en') && t.id !== 'KJV');
// Psalms numbered as in the Latin Vulgate, so their verses do not match the KJV's there
const VULGATE_PSALMS = new Set(['CPDV']);

export function getVerseStudy(db: Database.Database, book: number, chapter: number, verse: number) {
  const kjv = db.prepare("SELECT text FROM verses WHERE translation = 'KJV' AND book = ? AND chapter = ? AND verse = ?")
    .get(book, chapter, verse) as { text: string } | undefined;
  if (!kjv) return null;

  const row = db.prepare("SELECT tokens FROM verse_tokens WHERE translation = 'KJV' AND book = ? AND chapter = ? AND verse = ?")
    .get(book, chapter, verse) as { tokens: string } | undefined;
  const tokens = row ? JSON.parse(row.tokens) as VerseToken[] : [];
  const ids = [...new Set(tokens.flatMap(t => {
    const id = typeof t === 'string' || !t.s ? undefined : primaryStrongs(t.s);
    return id ? [id] : [];
  }))];
  const entries = new Map((ids.length
    ? (db.prepare(`SELECT id, original, transliteration, definition, derivation, language FROM strongs WHERE id IN (${ids.map(() => '?').join(',')})`).all(...ids) as (StrongsSummary & { derivation: string | null })[])
      .map(({ derivation, ...e }) => ({ ...e, definition: leadingSense(e.definition, derivation) }))
    : []).map(e => [e.id, e]));
  const words: VerseWord[] = tokens.flatMap(t => {
    if (typeof t === 'string') return [];
    const id = t.s && primaryStrongs(t.s);
    return [{ text: t.t.trim(), added: !!t.a, entry: id ? entries.get(id) : undefined }];
  }).filter(w => w.text);

  const others = db.prepare(`SELECT translation, text FROM verses WHERE book = ? AND chapter = ? AND verse = ? AND translation IN (${ENGLISH.map(() => '?').join(',')})`)
    .all(book, chapter, verse, ...ENGLISH.map(t => t.id)) as { translation: string; text: string }[];
  const translations = ENGLISH.filter(t => book !== 19 || !VULGATE_PSALMS.has(t.id)).flatMap(t => {
    const found = others.find(o => o.translation === t.id);
    return found ? [{ id: t.id, name: t.name, text: found.text }] : [];
  });

  const refs = db.prepare(`
    SELECT to_book AS book, to_chapter AS chapter, to_verse_start AS start, to_verse_end AS end, v.text
    FROM cross_references
    LEFT JOIN verses v ON v.translation = 'KJV' AND v.book = to_book AND v.chapter = to_chapter AND v.verse = to_verse_start
    WHERE from_book = ? AND from_chapter = ? AND from_verse_start <= ? AND from_verse_end >= ?
    ORDER BY votes DESC LIMIT 12
  `).all(book, chapter, verse, verse) as { book: number; chapter: number; start: number; end: number; text: string | null }[];
  const crossReferences = refs.flatMap(r => {
    const info = getBookById(r.book);
    return info && r.text ? [{ ...r, name: info.name, text: r.text }] : [];
  });

  const lastVerse = (db.prepare("SELECT MAX(verse) AS n FROM verses WHERE translation = 'KJV' AND book = ? AND chapter = ?").get(book, chapter) as { n: number }).n;
  return { text: kjv.text, words, translations, crossReferences, lastVerse };
}
