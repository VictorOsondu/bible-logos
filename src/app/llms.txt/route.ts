// A plain-language guide to the site for AI assistants (https://llmstxt.org).
import { DATA_SOURCES, FAQ } from '@/lib/about';
import { NAV_SECTIONS } from '@/lib/navigation';
import { UNLISTED } from '@/lib/sitemap';
import { SITE_NAME, absoluteUrl } from '@/lib/site';
import { THEME_STUDIES, hasStudyContent } from '@/lib/theme-studies';

export const dynamic = 'force-static';

export function GET() {
  const pages = NAV_SECTIONS.flatMap(s => s.links).filter(l => !UNLISTED.has(l.href));
  const text = `# ${SITE_NAME}

> ${FAQ[0].answer}

All Bible texts are in the public domain or openly licensed; each page names its translation's licence. Citations and quotations are welcome: link to the page you quote.

## Address patterns

- Chapter (KJV, every word linked to Hebrew or Greek): ${absoluteUrl('/reader/john/3')}
- Chapter in another edition: ${absoluteUrl('/reader/john/3?translations=BSB')} (codes listed on ${absoluteUrl('/about')})
- Verse, word by word with Strong's numbers, other translations and cross-references: ${absoluteUrl('/reader/john/3/16')}
- Strong's entry (H = Hebrew, G = Greek): ${absoluteUrl('/word/G26')}, ${absoluteUrl('/word/H2617')}
- Book slugs are the English name in lower case with hyphens: genesis, 1-samuel, song-of-solomon, revelation

## Main pages

${pages.map(l => `- [${l.label}](${absoluteUrl(l.href)}): ${l.description}`).join('\n')}
- [Reference](${absoluteUrl('/reference')}): People, places, parables, prophecies and more
- [About](${absoluteUrl('/about')}): sources, licences and methods

## Theme studies

${THEME_STUDIES.filter(hasStudyContent).map(s => `- [${s.title}](${absoluteUrl(`/themes/${s.slug}`)}): ${s.overview}`).join('\n')}

## Questions

${FAQ.slice(1).map(f => `### ${f.question}\n\n${f.answer}`).join('\n\n')}

## Data sources

${DATA_SOURCES.map(s => `- [${s.name}](${s.url}): ${s.use} (${s.licence})`).join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
