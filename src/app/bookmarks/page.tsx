import type { Metadata } from 'next';
import { NOINDEX } from '@/lib/site';
import { getEditionCatalogue } from '@/lib/edition-data';
import Bookmarks from '@/components/Bookmarks';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Bookmarks', robots: NOINDEX };
export default function BookmarksPage() { return <Bookmarks catalogue={getEditionCatalogue()} />; }
