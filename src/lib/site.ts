// The public address of the site. Search engines only index it when SITE_URL is set (at build time,
// since static pages are rendered then): previews and local copies stay out of search results.
import type { Metadata } from 'next';
import type { BookInfo } from './bible-books';
import type { LibraryBook } from './text-library';
import { slugOf } from './text-library';

export const SITE_NAME = 'Bible Logos';

const configured = process.env.SITE_URL?.trim().replace(/\/+$/, '');

export const SITE_URL = configured || 'http://localhost:3000';

/** Whether search engines may index the site. */
export const isIndexable = Boolean(configured);

export const absoluteUrl = (path = '/') => new URL(path, `${SITE_URL}/`).toString();

/** The edition a book opens in when no translation is chosen. */
export const defaultEdition = (book: BookInfo | LibraryBook) => ('defaultVersion' in book ? book.defaultVersion : 'KJV');

/** The canonical address of a chapter: the plain path in the book's default edition, otherwise with that one edition. */
export function chapterPath(book: BookInfo | LibraryBook, chapter: number, edition = defaultEdition(book)) {
  const path = `/reader/${slugOf(book)}/${chapter}`;
  return edition === defaultEdition(book) ? path : `${path}?translations=${encodeURIComponent(edition)}`;
}

/** A Bible verse's own study page. */
export const versePath = (book: { name: string }, chapter: number, verse: number) => `/reader/${slugOf(book)}/${chapter}/${verse}`;

/** Page metadata with its canonical address and matching social cards (Next replaces, not merges, openGraph). */
// Pages with their own opengraph-image pass `image: false` so that file supplies the image.
export function pageMetadata({ title, description, path, type = 'website', image = true }: { title: string; description: string; path: string; type?: 'website' | 'article'; image?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: 'en_GB', type, ...(image ? { images: ['/opengraph-image'] } : {}) },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** For personal and query-driven pages: links are still followed. */
export const NOINDEX: Metadata['robots'] = { index: false, follow: true };

/** Shortens text for a meta description, at a word boundary. */
export function snippet(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[\s,;:.]+$/, '')}…`;
}
