import type { MetadataRoute } from 'next';
import { absoluteUrl, isIndexable } from '@/lib/site';
import { sitemapIds } from '@/lib/sitemap';

// Endless query-driven results are not crawled. Personal pages stay crawlable so their noindex is seen.
const PRIVATE = ['/api/', '/search', '/compare'];

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    // Every crawler is welcome, AI search and training ones included: the texts are public domain or openly licensed.
    rules: { userAgent: '*', allow: '/', disallow: PRIVATE },
    sitemap: sitemapIds().map(({ id }) => absoluteUrl(`/sitemap/${id}.xml`)),
  };
}
