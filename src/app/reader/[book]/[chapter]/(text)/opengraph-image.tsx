import { getBookBySlug } from '@/lib/bible-books';
import { editionChapters } from '@/lib/edition-data';
import { ogContentType, ogImage, ogSize } from '@/lib/og';
import { defaultEdition } from '@/lib/site';

export const alt = 'Bible chapter';
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ book: string; chapter: string }> }) {
  const { book, chapter } = await params;
  const info = getBookBySlug(book);
  if (!info || !/^\d+$/.test(chapter)) return ogImage({ eyebrow: 'Bible Logos', title: 'Chapter not found' });
  // The same chapter label as the page title, in the book's default edition
  const label = editionChapters(defaultEdition(info), info.id).find(c => c.chapter === Number(chapter))?.label ?? chapter;
  return ogImage({
    eyebrow: info.testament === 'Library' ? 'Explore writings' : info.testament === 'OT' ? 'Old Testament' : 'New Testament',
    title: `${info.name} ${label}`,
    subtitle: info.testament === 'Library' ? undefined : "Every KJV word linked to its Hebrew or Greek original, with Strong's numbers and cross-references.",
  });
}
