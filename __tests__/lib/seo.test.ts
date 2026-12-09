import { describe, it, expect, vi, afterEach } from 'vitest';
import { getBookBySlug } from '@/lib/bible-books';
import { isDatabaseAvailable } from '@/lib/db';

// SITE_URL is read when the module loads
async function loadSite(url?: string) {
  vi.resetModules();
  if (url === undefined) vi.stubEnv('SITE_URL', '');
  else vi.stubEnv('SITE_URL', url);
  return {
    site: await import('@/lib/site'),
    robots: (await import('@/app/robots')).default,
    sitemap: await import('@/lib/sitemap'),
  };
}

afterEach(() => vi.unstubAllEnvs());

describe('site address', () => {
  it('keeps unconfigured sites out of search engines', async () => {
    const { site, robots } = await loadSite();
    expect(site.isIndexable).toBe(false);
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });

  it('builds absolute URLs from SITE_URL without a trailing slash', async () => {
    const { site } = await loadSite('https://example.org/');
    expect(site.isIndexable).toBe(true);
    expect(site.absoluteUrl('/word/H430')).toBe('https://example.org/word/H430');
  });

  it('lists every sitemap and keeps private pages out of robots.txt', async () => {
    const { robots, sitemap } = await loadSite('https://example.org');
    const result = robots();
    expect(result.sitemap).toEqual(sitemap.sitemapIds().map(({ id }) => `https://example.org/sitemap/${id}.xml`));
    expect(result.rules).toMatchObject({ userAgent: '*', allow: '/', disallow: expect.arrayContaining(['/api/', '/search']) });
  });
});

describe('chapterPath', () => {
  it('omits the default edition and keeps any other', async () => {
    const { site } = await loadSite();
    const john = getBookBySlug('john')!;
    const didache = getBookBySlug('didache')!;
    expect(site.chapterPath(john, 3)).toBe('/reader/john/3');
    expect(site.chapterPath(john, 3, 'BSB')).toBe('/reader/john/3?translations=BSB');
    expect(site.chapterPath(didache, 1)).toBe('/reader/didache/1');
    expect(site.chapterPath(didache, 1, 'KJV')).toBe('/reader/didache/1?translations=KJV');
  });
});

describe('sitemaps', () => {
  it('lists pages without private or duplicate entries', async () => {
    const { sitemap } = await loadSite('https://example.org');
    const urls = sitemap.SITEMAPS.pages().map(e => e.url);
    expect(urls).toContain('https://example.org/');
    expect(urls).toContain('https://example.org/themes');
    expect(urls.some(u => /\/(search|compare|bookmarks|study-notes)$/.test(u))).toBe(false);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it.skipIf(!isDatabaseAvailable())('lists every KJV chapter and Strong\'s entry', async () => {
    const { sitemap } = await loadSite('https://example.org');
    const bible = sitemap.SITEMAPS.bible();
    expect(bible).toHaveLength(1189);
    expect(bible[0].url).toBe('https://example.org/reader/genesis/1');
    expect(sitemap.SITEMAPS.hebrew()[0].url).toBe('https://example.org/word/H1');
    expect(sitemap.SITEMAPS.greek().length).toBeGreaterThan(5000);
  });
});
