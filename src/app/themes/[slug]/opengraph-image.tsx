import { ogContentType, ogImage, ogSize } from '@/lib/og';
import { snippet } from '@/lib/site';
import { getThemeStudy, THEME_STUDIES } from '@/lib/theme-studies';

export const alt = 'Bible theme study';
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return THEME_STUDIES.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const study = getThemeStudy((await params).slug);
  return ogImage({ eyebrow: 'Bible theme study', title: study?.title ?? 'Study not found', subtitle: study ? snippet(study.overview, 120) : undefined });
}
