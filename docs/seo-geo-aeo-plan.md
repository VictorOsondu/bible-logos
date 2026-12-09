# SEO / GEO / AEO plan

**Status (2026-12-09):** phases 1–7 are implemented on branch `feat/seo-geo-aeo`. Indexing switches on when `SITE_URL` is set at build time. The launch checklist below is what remains.

## Launch checklist
1. Build with `SITE_URL=https://<domain>` and serve over HTTPS (set HSTS at the proxy).
2. Check `https://<domain>/robots.txt` lists seven sitemaps and does not say `Disallow: /`.
3. Verify the domain in Google Search Console and Bing Webmaster Tools; submit every sitemap from robots.txt. To roll verse pages out in waves, remove `verses-ot` from `src/lib/sitemap.ts` at first.
4. Spot-check with the Rich Results Test and validator.schema.org: `/reader/john/3/16`, `/word/G26`, `/themes/redemption`, `/about`.
5. Share a chapter, word and theme link to check the social cards.
6. Watch indexed pages, `/word/*` and verse impressions, and AI referrers (chatgpt.com, perplexity.ai, claude.ai) in server logs.
7. Known data issue: the CPDV and Wycliffe number the Psalms as the Vulgate does; verse pages leave the CPDV out of the Psalms for that reason.

Audit date: 2026-12-08. Prerequisite: a public production domain (none is configured; README frames the app as personal/local). Everything below assumes `SITE_URL` is set.

## Audit findings

| Area | State | Impact |
|---|---|---|
| `metadataBase` / canonical URLs | Missing everywhere | OG/canonical URLs can't resolve; duplicate URLs compete |
| `sitemap.ts`, `robots.ts` | Missing | ~1,189 chapters, ~14k Strong's entries, themes, library undiscoverable |
| Per-page metadata | Only layout, reader chapter, reader index, library, reference, themes | ~25 pages share the root title/description |
| `/word/[strongs]` | No `generateMetadata` | Highest long-tail value page ("H430 meaning", "agape Greek") has generic title |
| `/persons`, `/reading-plans` | `'use client'` pages | Cannot export metadata; persons data hard-coded in client component |
| Reader chapter description | "Read X N in the available editions." | Thin, identical pattern; no verse snippet |
| Duplicate URLs | `?translations=`, `?chapters=`, `?page=` variants of same chapter/word | Need canonicals; `/search`, `/compare`, `/concordance?q=` should be `noindex` |
| Structured data (JSON-LD) | None | No rich results, weak entity signals for AI engines |
| OG/Twitter images | None | Poor social/AI-card previews |
| `llms.txt` | None | Missed GEO surface |
| Personal pages | `/bookmarks`, `/study-notes` (localStorage, no h1) | Should be `noindex` |
| Rendering | Mostly server-rendered, SQLite, `revalidate` on home | Good: content is in HTML for crawlers |
| Verse anchors | `#v16` ids exist | Good basis for verse-level citation |
| `lang="en-GB"` | Set | Fine; per-edition non-English texts (library) should set `lang` on content |
| Headings | h1 on 32/34 pages | Fine; fix bookmarks/study-notes |
| Security headers / CSP | Strict | Allow JSON-LD inline scripts (already `'unsafe-inline'`) |

## Plan (priority order)

### Phase 1 — Technical foundations (1 day)
1. `src/lib/site.ts`: `SITE_URL` from `SITE_URL`; set `metadataBase`, `title.template: '%s — Bible Logos'`, default `alternates.canonical: './'`, `openGraph.siteName/locale`, `twitter.card`.
2. `src/app/robots.ts`: allow all; disallow `/api/`, `/search`, `/compare`, `/bookmarks`, `/study-notes`; reference sitemap. Explicitly allow AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) unless a policy decision says otherwise.
3. `src/app/sitemap.ts` using `generateSitemaps` (split: static pages, chapters per edition default only, Strong's H, Strong's G, themes, library). Check Next 16 docs in `node_modules/next/dist/docs/` for current sitemap API.
4. Canonicals: reader chapter → `/reader/{book}/{chapter}` (drop query unless non-default edition, then keep `?translations=X` single value); word → `/word/{id}` page 1; paginated pages `?page=n` self-canonical.
5. `robots: { index: false }` metadata on search, compare, concordance-with-query, bookmarks, study-notes.
6. Split `/persons` and `/reading-plans` into server page (metadata + data) + client island for filters. Move `PERSONS` to `src/lib/persons.ts`.

### Phase 2 — On-page metadata (1–2 days)
1. `generateMetadata` for `/word/[strongs]`: title `H430 אֱלֹהִים (elohim) — Meaning & KJV Usage`; description = first ~155 chars of definition + occurrence count.
2. Reader chapter: description = first verse(s) text (KJV) truncated to 155 chars; title `Genesis 1 (KJV) — Hebrew & Strong's`. Library editions: use edition name + label.
3. Unique `metadata` export for every static topic page (alphabet, covenants, figures, genealogy, geography, miracles, names-of-god, parables, parallels, passages, prayers, prophecies, sacrifices, timeline, typology, verse-of-the-day, reference).
4. Dynamic OG images via `opengraph-image.tsx` for chapter, word, theme (fonts already in `data/fonts`).
5. Add h1 to bookmarks/study-notes; set `lang="he"/"el"` on original-language spans; `lang` on non-English library texts.

### Phase 3 — Structured data (1–2 days)
Shared `<JsonLd>` server component (escape `<` in output).
- Site-wide: `WebSite` + `SearchAction` (`/search?q={search_term_string}`), `Organization`/`Person` publisher.
- Chapter: `Book` (Bible edition, `bookEdition`, `license`, `inLanguage`) + `Chapter` with `isPartOf`; `BreadcrumbList`.
- Word: `DefinedTerm` in `DefinedTermSet` "Strong's Concordance" (`termCode`, `name`=original, `alternateName`=transliteration, `description`).
- Themes: `Article` (author, `citation` from sources, `license` CC BY-NC 4.0), `BreadcrumbList`.
- Persons / names-of-god / parables / miracles: `ItemList` of `Thing`/`Person` with `sameAs` Wikidata where known.
- FAQ-style sections → `FAQPage` only where content genuinely is Q&A.

### Phase 4 — AEO (answer engines, featured snippets) (2–3 days)
1. Answer-first blocks: on word, theme, person, parable, miracle pages, open with a 40–60 word direct answer ("What does H26 *agapē* mean?") in a `<p>` directly under the h1.
2. Question-form h2s on theme/topic pages ("What is a covenant in the Bible?").
3. Verse-level deep links: ensure `#v{n}` anchors render visible verse refs; consider `/reader/{book}/{chapter}/{verse}` route (canonical to chapter with fragment, or standalone verse page with Strong's breakdown — high long-tail value: "John 3:16 Greek meaning").
4. Tables/lists in semantic HTML (`<table>`, `<ol>`, `<dl>`) for definitions, KJV usage counts, timelines.
5. Visible "Last reviewed" date + sources on theme studies (`dateModified` in JSON-LD).

### Phase 5 — GEO (generative engines: ChatGPT, Perplexity, Gemini, Claude) (1–2 days)
1. `public/llms.txt` (+ generated `llms-full.txt` route for themes/topic summaries): what the site is, licences, URL patterns (`/word/H430`, `/reader/john/3#v16`).
2. Citation-friendly facts: stable URLs, explicit licence + source attribution per edition (already strong — surface in markup and JSON-LD `license`, `isBasedOn`).
3. Entity clarity: consistent naming ("Bible Logos"), About page (`/about`) explaining provenance, data sources (OpenScriptures, STEPBible etc.), methodology, maintainer — E-E-A-T and AI trust signal.
4. Plain-text summaries per theme/person at top of page (AI engines quote the first coherent paragraph).
5. Avoid client-only content; keep tooltips/word panels' key data also in server HTML (check `ResearchPanel`, `WordRelationships`).

### Phase 6 — Performance & CWV (ongoing)
1. Audit LCP on reader chapter (large token lists; check HTML size for long chapters e.g. Psalm 119 with multiple editions).
2. Cache headers for static chapter pages: switch reader/word to ISR (`revalidate`) or `generateStaticParams` for default edition; DB is read-only at runtime.
3. Confirm fonts `display: swap` (done) and subset sizes.

### Phase 7 — Verification & monitoring
- Tests: vitest for `sitemap.ts`/`robots.ts` output, JSON-LD validity snapshot; Playwright check every indexable route has unique `<title>`, description, canonical, single h1.
- Google Search Console + Bing Webmaster (IndexNow ping on deploy), Rich Results Test, Schema validator.
- Track: indexed pages, impressions on `/word/*`, AI referrals (chatgpt.com, perplexity.ai) in server logs (no client tracking, consistent with privacy stance).

## Decisions
- Domain: not in production yet. Build everything behind `SITE_URL`; when unset, serve `noindex` + `Disallow: /` so previews/staging never get indexed.
- AI crawlers (recommended): allow all, training included. Texts are public domain/open; being in training data and AI retrieval is the GEO goal. Optional carve-out: disallow training bots (GPTBot, ClaudeBot, Google-Extended, CCBot) on `/themes/` only if CC BY-NC terms matter; keep retrieval bots (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot) allowed everywhere.
- Verse pages (recommended): yes, but in a second wave after chapters/words are indexed. Route `/reader/{book}/{chapter}/{verse}`, KJV word-by-word Strong's breakdown + cross-refs + other editions' renderings, so the page has its own content. Add to sitemap in batches (NT first).
