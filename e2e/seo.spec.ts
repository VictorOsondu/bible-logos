import { test, expect } from '@playwright/test';

// Indexable pages each need their own title, description and canonical address, and one main heading.
const PAGES = [
  '/', '/about', '/reader', '/library', '/concordance', '/passages', '/themes', '/themes/redemption', '/verse-of-the-day',
  '/reading-plans', '/reference', '/parables', '/miracles', '/prophecies', '/typology', '/covenants', '/parallels',
  '/names-of-god', '/persons', '/prayers', '/sacrifices', '/figures', '/geography', '/genealogy', '/timeline', '/alphabet',
  '/reader/john/3', '/reader/psalms/23', '/reader/didache/1', '/reader/john/3/16', '/reader/genesis/1/1', '/word/G26', '/word/H430',
];

const meta = (html: string, pattern: RegExp) => html.match(pattern)?.[1];

test.describe('search engine metadata', () => {
  test.skip(({ isMobile }) => isMobile, 'markup is the same on every device');

  test('every indexable page has unique metadata and one h1', async ({ request }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const path of PAGES) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      const title = meta(html, /<title>([^<]*)<\/title>/);
      const description = meta(html, /<meta name="description" content="([^"]*)"/);
      const canonical = meta(html, /<link rel="canonical" href="([^"]*)"/);
      expect(title, `${path} title`).toBeTruthy();
      expect(description, `${path} description`).toBeTruthy();
      expect(new URL(canonical!).pathname, `${path} canonical`).toBe(path);
      expect(html.match(/<h1[\s>]/g) ?? [], `${path} h1`).toHaveLength(1);
      expect(titles.get(title!), `${path} shares its title`).toBeUndefined();
      expect(descriptions.get(description!), `${path} shares its description`).toBeUndefined();
      titles.set(title!, path);
      descriptions.set(description!, path);
    }
  });

  test('personal and query pages are not indexed', async ({ request }) => {
    // Without SITE_URL every page is noindex; otherwise ordinary pages must stay indexable
    if (!/^Disallow: \/$/m.test(await (await request.get('/robots.txt')).text())) {
      expect(await (await request.get('/reader/john/3')).text()).not.toMatch(/<meta name="robots" content="noindex/);
    }
    for (const path of ['/search?q=love', '/compare?book=43&chapter=3&verse=16', '/bookmarks', '/study-notes', '/concordance?q=love']) {
      expect(await (await request.get(path)).text(), path).toMatch(/<meta name="robots" content="noindex/);
    }
  });

  test('unknown verses and words return 404', async ({ request }) => {
    for (const path of ['/reader/john/3/99', '/reader/tobit/1/1', '/reader/john/99', '/word/X1']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test('structured data is valid JSON on content pages', async ({ request }) => {
    for (const [path, type] of [['/reader/john/3', 'Chapter'], ['/reader/john/3/16', 'Quotation'], ['/word/G26', 'DefinedTerm'], ['/themes/redemption', 'Article'], ['/about', 'FAQPage']]) {
      const html = await (await request.get(path)).text();
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap(m => [JSON.parse(m[1])].flat());
      expect(blocks.map(b => b['@type']), path).toContain(type);
    }
  });

  test('robots.txt, sitemaps and llms.txt are served', async ({ request }) => {
    expect(await (await request.get('/robots.txt')).text()).toContain('User-Agent: *');
    expect((await request.get('/sitemap/pages.xml')).status()).toBe(200);
    expect(await (await request.get('/llms.txt')).text()).toMatch(/^# Bible Logos/);
  });
});
