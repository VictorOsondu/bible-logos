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
    const nt = sitemap.SITEMAPS['verses-nt']();
    expect(nt[0].url).toBe('https://example.org/reader/matthew/1/1');
    expect(nt.length + sitemap.SITEMAPS['verses-ot']().length).toBe(31102);
  });
});

describe('structured data', () => {
  it('numbers breadcrumbs from the home page', async () => {
    await loadSite('https://example.org');
    const { breadcrumbs } = await import('@/lib/structured-data');
    expect(breadcrumbs([['Concordance', '/concordance'], ['G26', '/word/G26']])).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Home', item: 'https://example.org/' },
        { position: 2, name: 'Concordance', item: 'https://example.org/concordance' },
        { position: 3, name: 'G26', item: 'https://example.org/word/G26' },
      ],
    });
  });

  it('describes a Strong\'s entry as a defined term', async () => {
    await loadSite('https://example.org');
    const { wordData } = await import('@/lib/structured-data');
    expect(wordData({ id: 'G26', original: 'ἀγάπη', transliteration: 'agápē', definition: 'love', language: 'greek', kjv_usage: 'charity, love' })).toMatchObject({
      '@type': 'DefinedTerm', termCode: 'G26', name: 'ἀγάπη', inLanguage: 'grc', url: 'https://example.org/word/G26',
      inDefinedTermSet: { '@type': 'DefinedTermSet' },
    });
  });

  it('cannot be broken out of its script element', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const JsonLd = (await import('@/components/JsonLd')).default;
    const html = renderToStaticMarkup(createElement(JsonLd, { data: { name: '</script><script>alert(1)</script>' } }));
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).toContain('\\u003c/script>');
  });
});

describe('llms.txt', () => {
  it('describes the public pages with absolute links', async () => {
    await loadSite('https://example.org');
    const { GET } = await import('@/app/llms.txt/route');
    const text = await GET().text();
    expect(text).toMatch(/^# Bible Logos\n\n> /);
    expect(text).toContain('(https://example.org/about)');
    expect(text).toContain('https://example.org/reader/john/3/16');
    expect(text).not.toContain('/bookmarks');
  });
});

describe('snippet', () => {
  it('cuts long text at a word boundary', async () => {
    const { snippet } = await loadSite().then(m => m.site);
    expect(snippet('short text')).toBe('short text');
    const cut = snippet('word '.repeat(60));
    expect(cut.length).toBeLessThanOrEqual(159);
    expect(cut.endsWith('word…')).toBe(true);
  });
});
