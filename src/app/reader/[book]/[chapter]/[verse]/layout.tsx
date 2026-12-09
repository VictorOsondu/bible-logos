import { getDb } from '@/lib/db';
import { notFound } from 'next/navigation';
import { getBookBySlug } from '@/lib/bible-books';

/** Rejects library works and unknown verses before the loading screen streams, so they get a real 404. */
export default async function VerseLayout(props: { children: React.ReactNode; params: Promise<{ book: string; chapter: string; verse: string }> }) {
  const params = await props.params;
  const book = getBookBySlug(params.book);
  if (!book || book.testament === 'Library' || !/^\d+$/.test(params.verse)
    || !getDb().prepare("SELECT 1 FROM verses WHERE translation = 'KJV' AND book = ? AND chapter = ? AND verse = ?").get(book.id, Number(params.chapter), Number(params.verse))) notFound();
  return props.children;
}
