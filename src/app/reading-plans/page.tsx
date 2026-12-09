import type { Metadata } from 'next';
import ReadingPlans from '@/components/ReadingPlans';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Bible Reading Plans',
  description: 'Free guided Bible reading plans, such as 30 days through the Gospels and 21 days of wisdom, with daily chapters and progress saved in your browser.',
  path: '/reading-plans',
});

export default function ReadingPlansPage() {
  return <ReadingPlans />;
}
