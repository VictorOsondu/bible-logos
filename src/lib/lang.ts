/** The language of Hebrew or Greek text, so it can be marked up for screen readers, search engines and fonts. */
export function scriptLang(text: string): { lang?: 'he' | 'grc'; dir?: 'rtl' } {
  if (/[֐-׿]/.test(text)) return { lang: 'he', dir: 'rtl' };
  if (/[Ͱ-Ͽἀ-῿]/.test(text)) return { lang: 'grc' };
  return {};
}
