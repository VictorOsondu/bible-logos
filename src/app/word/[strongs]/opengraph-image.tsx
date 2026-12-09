import { getDb } from '@/lib/db';
import { latinOnly, ogContentType, ogImage, ogSize } from '@/lib/og';
import { snippet } from '@/lib/site';
import { leadingSense } from '@/lib/strongs';

export const alt = "Strong's concordance entry";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ strongs: string }> }) {
  const { strongs } = await params;
  const entry = getDb().prepare('SELECT id, transliteration, definition, derivation, language FROM strongs WHERE id = ?').get(strongs) as
    { id: string; transliteration: string; definition: string; derivation: string | null; language: string } | undefined;
  if (!entry) return ogImage({ eyebrow: "Strong's concordance", title: 'Word not found' });
  return ogImage({
    eyebrow: `Strong's ${entry.id} · ${entry.language === 'hebrew' ? 'Hebrew' : 'Greek'}`,
    title: latinOnly(entry.transliteration),
    subtitle: snippet(latinOnly(leadingSense(entry.definition, entry.derivation)), 120),
  });
}
