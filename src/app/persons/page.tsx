import type { Metadata } from 'next';
import Persons from '@/components/Persons';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Key People of the Bible — Names, Meanings & Verses',
  description: 'Major figures of the Old and New Testaments, from Abraham and Moses to Peter and Paul: the meaning of each name in Hebrew or Greek, their story and key verses.',
  path: '/persons',
});

export default function PersonsPage() {
  return <Persons />;
}
