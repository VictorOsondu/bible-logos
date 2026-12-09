import type { Metadata } from 'next';
import { NOINDEX } from '@/lib/site';
import { getEditionCatalogue } from '@/lib/edition-data';
import StudyNotes from '@/components/StudyNotes';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Study notes', robots: NOINDEX };
export default function StudyNotesPage() { return <StudyNotes catalogue={getEditionCatalogue()} />; }
