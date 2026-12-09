import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { DATA_SOURCES, FAQ } from '@/lib/about';
import { pageMetadata } from '@/lib/site';
import { breadcrumbs } from '@/lib/structured-data';
import { TRANSLATIONS } from '@/lib/translations';

export const metadata: Metadata = pageMetadata({
  title: 'About — Sources, Licences & Methods',
  description: "Where Bible Logos' texts come from: the Strong's-tagged KJV, Strong's Hebrew and Greek dictionaries, openly licensed translations and OpenBible.info cross-references, with each licence.",
  path: '/about',
});

const heading = 'font-serif text-2xl font-semibold text-parchment-50 mt-12 mb-4';
const link = 'text-gold-400 hover:underline';

export default function AboutPage() {
  return (
    <main className="flex-1 px-4 py-8 lg:px-8 lg:py-12 max-w-3xl">
      <JsonLd data={[
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        },
        breadcrumbs([['About', '/about']]),
      ]} />
      <h1 className="font-serif text-4xl font-semibold text-parchment-50 mb-4">About Bible Logos</h1>
      <p className="text-parchment-300 leading-relaxed">{FAQ[0].answer}</p>
      <p className="mt-3 text-parchment-300 leading-relaxed">
        It began as a fork of <a className={link} href="https://github.com/quantumnic/biblelens">BibleLens</a> by Nicola Spieser, and its
        source code is open on <a className={link} href="https://github.com/VictorOsondu/bible-logos">GitHub</a>, where you
        can <a className={link} href="https://github.com/VictorOsondu/bible-logos/issues">report a mistake</a>.
      </p>

      <h2 className={heading}>Questions</h2>
      <dl className="space-y-5">
        {FAQ.slice(1).map(f => (
          <div key={f.question}>
            <dt className="font-semibold text-parchment-100">{f.question}</dt>
            <dd className="mt-1 text-parchment-300 leading-relaxed">{f.answer}</dd>
          </div>
        ))}
      </dl>

      <h2 className={heading}>Data sources</h2>
      <p className="text-parchment-400 mb-4">Every download is checked against a SHA-256 hash, and pinned to an exact commit or release where the source publishes one.</p>
      <ul className="space-y-3">
        {DATA_SOURCES.map(s => (
          <li key={s.name}>
            <a href={s.url} className={link}>{s.name}</a>
            <span className="block text-sm text-parchment-300">{s.use} · <span className="text-parchment-500">{s.licence}</span></span>
          </li>
        ))}
      </ul>

      <h2 className={heading}>Translations and licences</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-parchment-500 border-b border-parchment-800">
            <tr><th scope="col" className="py-2 pr-4 font-medium">Code</th><th scope="col" className="py-2 pr-4 font-medium">Edition</th><th scope="col" className="py-2 font-medium">Licence</th></tr>
          </thead>
          <tbody>
            {TRANSLATIONS.map(t => (
              <tr key={t.id} className="border-b border-parchment-900 align-top">
                <td className="py-2 pr-4 font-semibold text-parchment-100">{t.id}</td>
                <td className="py-2 pr-4 text-parchment-200">{t.name}</td>
                <td className="py-2 text-parchment-400">{t.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-sm text-parchment-400">
        Original theme studies are licensed CC BY-NC 4.0 (<Link className={link} href="/themes-licence.txt">scope and attribution</Link>).
      </p>
    </main>
  );
}
