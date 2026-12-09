import { ogContentType, ogImage, ogSize } from '@/lib/og';

export const alt = "Bible Logos — the KJV with Strong's Hebrew and Greek";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ eyebrow: 'Free Bible study', title: "Every KJV word linked to its Hebrew or Greek original", subtitle: "Strong's concordance, cross-references, open translations and guided theme studies." });
}
