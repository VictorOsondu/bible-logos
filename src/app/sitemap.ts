import type { MetadataRoute } from 'next';
import { SITEMAPS, sitemapIds, type SitemapId } from '@/lib/sitemap';

export const generateSitemaps = sitemapIds;

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = await props.id;
  return id in SITEMAPS ? SITEMAPS[id as SitemapId]() : [];
}
