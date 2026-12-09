// The sitemaps listed in robots.txt: one per kind of page, each well under the 50,000-URL limit.
import type { MetadataRoute } from 'next';
import { BIBLE_BOOKS } from './bible-books';
import { getDb } from './db';
import { editionChapters } from './edition-data';
import { NAV_SECTIONS } from './navigation';
import { absoluteUrl, chapterPath, defaultEdition } from './site';
import { LIBRARY_BOOKS } from './text-library';
import { THEME_STUDIES, hasStudyContent } from './theme-studies';

type Entries = MetadataRoute.Sitemap;

// Personal and query-driven pages are kept out of the index (see robots.ts).
const UNLISTED = new Set(['/search', '/compare', '/bookmarks', '/study-notes']);

const pages = (): Entries => [
  { url: absoluteUrl('/'), priority: 1 },
  ...['/about', '/reference', ...NAV_SECTIONS.flatMap(s => s.links.map(l => l.href))]
    .filter(href => !UNLISTED.has(href))
    .map(href => ({ url: absoluteUrl(href), priority: 0.8 })),
  ...THEME_STUDIES.filter(hasStudyContent).map(study => ({ url: absoluteUrl(`/themes/${study.slug}`), priority: 0.7 })),
];

const chapters = (books: typeof BIBLE_BOOKS | typeof LIBRARY_BOOKS): Entries =>
  books.flatMap(book => editionChapters(defaultEdition(book), book.id)
    .map(({ chapter }) => ({ url: absoluteUrl(chapterPath(book, chapter)), priority: 0.6 })));

const words = (language: 'H' | 'G'): Entries =>
  (getDb().prepare('SELECT id FROM strongs WHERE id LIKE ? ORDER BY CAST(SUBSTR(id, 2) AS INTEGER)').all(`${language}%`) as { id: string }[])
    .map(({ id }) => ({ url: absoluteUrl(`/word/${id}`), priority: 0.5 }));

export const SITEMAPS = {
  pages,
  bible: () => chapters(BIBLE_BOOKS),
  library: () => chapters(LIBRARY_BOOKS),
  hebrew: () => words('H'),
  greek: () => words('G'),
} satisfies Record<string, () => Entries>;

export type SitemapId = keyof typeof SITEMAPS;

export const sitemapIds = () => (Object.keys(SITEMAPS) as SitemapId[]).map(id => ({ id }));
