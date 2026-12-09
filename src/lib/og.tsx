// Social card images (1200×630) for shared links and AI answer cards. ImageResponse only has a
// Latin font built in, so cards keep to Latin text: transliterations rather than Hebrew or Greek.
import { ImageResponse } from 'next/og';
import { SITE_NAME } from './site';

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = 'image/png';

export function ogImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#141210', color: '#f3efe6' }}>
        <div style={{ display: 'flex', fontSize: 30, color: '#d9b36a', letterSpacing: 2, textTransform: 'uppercase' }}>{eyebrow}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', fontSize: title.length > 40 ? 64 : 84, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          {subtitle && <div style={{ display: 'flex', fontSize: 34, color: '#c9c0ae', lineHeight: 1.35 }}>{subtitle}</div>}
        </div>
        <div style={{ display: 'flex', fontSize: 30, color: '#d9b36a' }}>{SITE_NAME}</div>
      </div>
    ),
    ogSize,
  );
}

/** Keeps characters the built-in font can draw (Latin, including accented transliterations). */
export const latinOnly = (text: string) => text.replace(/[^\u0000-ɏʰ-ͯᴀ-ᶿḀ-ỿ -⁯]/g, '').replace(/\s+/g, ' ').trim();
