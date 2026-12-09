import { getBookBySlug } from '@/lib/bible-books';
import { getDb } from '@/lib/db';
import { ogContentType, ogImage, ogSize } from '@/lib/og';
import { snippet } from '@/lib/site';

export const alt = 'Bible verse, word by word';
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ book: string; chapter: string; verse: string }> }) {
  const { book, chapter, verse } = await params;
  const info = getBookBySlug(book);
  const row = info && info.testament !== 'Library'
    ? getDb().prepare("SELECT text FROM verses WHERE translation = 'KJV' AND book = ? AND chapter = ? AND verse = ?").get(info.id, Number(chapter), Number(verse)) as { text: string } | undefined
    : undefined;
  if (!info || !row) return ogImage({ eyebrow: 'Bible Logos', title: 'Verse not found' });
  return ogImage({
    eyebrow: `Word by word · ${info.testament === 'OT' ? 'Hebrew' : 'Greek'}`,
    title: `${info.name} ${chapter}:${verse}`,
    subtitle: snippet(row.text, 140),
  });
}
