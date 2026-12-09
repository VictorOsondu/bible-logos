import type { Metadata } from 'next';
import Persons from '@/components/Persons';
import JsonLd from '@/components/JsonLd';
import { PERSONS } from '@/lib/persons';
import { pageMetadata } from '@/lib/site';
import { itemList } from '@/lib/structured-data';

export const metadata: Metadata = pageMetadata({
  title: 'Key People of the Bible — Names, Meanings & Verses',
  description: 'Major figures of the Old and New Testaments, from Abraham and Moses to Peter and Paul: the meaning of each name in Hebrew or Greek, their story and key verses.',
  path: '/persons',
});

export default function PersonsPage() {
  return (
    <>
      <JsonLd data={itemList('Key people of the Bible', '/persons', PERSONS.map(p => ({
        '@type': 'Person',
        name: p.name,
        ...(p.hebrew || p.greek ? { alternateName: p.hebrew ?? p.greek } : {}),
        description: `${p.category}. Name meaning: ${p.meaning}. ${p.description}`,
      })))} />
      <Persons />
    </>
  );
}
