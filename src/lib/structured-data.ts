// schema.org descriptions of pages (JSON-LD), so search engines and AI assistants can tell what
// each page is: a Bible chapter, a lexicon entry, a study article.
import type { BookInfo } from './bible-books';
import { SITE_NAME, absoluteUrl, chapterPath, versePath } from './site';
import type { LibraryBook } from './text-library';
import { getTranslation } from './translations';

type Thing = Record<string, unknown>;

const ORGANIZATION_ID = absoluteUrl('/#organization');
const WEBSITE_ID = absoluteUrl('/#website');

export const STRONGS_SET: Thing = {
  '@type': 'DefinedTermSet',
  '@id': absoluteUrl('/concordance#set'),
  name: "Strong's Exhaustive Concordance — Hebrew and Greek dictionaries",
  url: absoluteUrl('/concordance'),
};

export function siteGraph(description: string): Thing {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': ORGANIZATION_ID, name: `${SITE_NAME} contributors`, url: absoluteUrl('/'), logo: absoluteUrl('/icon.svg'), sameAs: ['https://github.com/VictorOsondu/bible-logos'] },
      { '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: absoluteUrl('/'), description, inLanguage: 'en-GB', publisher: { '@id': ORGANIZATION_ID } },
    ],
  };
}

/** Breadcrumbs from the home page; the last item is the current page. */
export function breadcrumbs(items: [name: string, path: string][]): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'] as const, ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluteUrl(path) })),
  };
}

export function chapterData({ book, label, edition, path, text }: { book: BookInfo | LibraryBook; label: string; edition: string; path: string; text: string }): Thing {
  const translation = getTranslation(edition);
  return {
    '@context': 'https://schema.org',
    '@type': 'Chapter',
    name: `${book.name} ${label}`,
    url: absoluteUrl(path),
    position: label,
    description: text,
    inLanguage: translation?.language ?? 'en',
    isPartOf: {
      '@type': 'Book',
      name: book.testament === 'Library' ? book.name : `The Holy Bible — ${book.name}`,
      bookEdition: translation?.name ?? edition,
      license: translation?.licenceUrl,
      copyrightNotice: translation?.licence,
    },
    isAccessibleForFree: true,
  };
}

export function verseData({ book, chapter, verse, text }: { book: BookInfo; chapter: number; verse: number; text: string }): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'Quotation',
    text,
    url: absoluteUrl(versePath(book, chapter, verse)),
    inLanguage: 'en',
    isAccessibleForFree: true,
    isPartOf: {
      '@type': 'Chapter',
      name: `${book.name} ${chapter}`,
      url: absoluteUrl(chapterPath(book, chapter)),
      isPartOf: { '@type': 'Book', name: `The Holy Bible — ${book.name}`, bookEdition: 'King James Version', copyrightNotice: getTranslation('KJV')?.licence },
    },
  };
}

export function wordData(entry: { id: string; original: string; transliteration: string; definition: string; language: string; kjv_usage: string | null }): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    '@id': absoluteUrl(`/word/${entry.id}`),
    termCode: entry.id,
    name: entry.original,
    alternateName: entry.transliteration,
    description: entry.definition,
    inLanguage: entry.language === 'hebrew' ? 'he' : 'grc',
    url: absoluteUrl(`/word/${entry.id}`),
    inDefinedTermSet: STRONGS_SET,
    ...(entry.kjv_usage ? { disambiguatingDescription: `Translated in the KJV as: ${entry.kjv_usage}` } : {}),
  };
}

export function articleData({ title, description, path, licence, sources }: { title: string; description: string; path: string; licence: string; sources: string[] }): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: 'en-GB',
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    license: licence,
    isAccessibleForFree: true,
    ...(sources.length ? { citation: sources } : {}),
  };
}

/** A list page, such as the people or parables of the Bible. */
export function itemList(name: string, path: string, items: Thing[]): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: absoluteUrl(path),
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
  };
}
