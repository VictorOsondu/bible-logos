import type { Metadata, Viewport } from 'next';
import { Inter, Literata } from 'next/font/google';
import './globals.css';
import StorageNotice from '@/components/StorageNotice';
import Sidebar from '@/components/Sidebar';
import ScrollToTop from '@/components/ScrollToTop';
import Footer from '@/components/Footer';
import ReadingProgress from '@/components/ReadingProgress';
import SearchModal from '@/components/SearchModal';
import { preferencesScript } from '@/lib/preferences';
import { SITE_NAME, SITE_URL, isIndexable } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import { siteGraph } from '@/lib/structured-data';

const ui = Inter({ subsets: ['latin', 'greek'], variable: '--font-ui', display: 'swap' });
const reading = Literata({ subsets: ['latin', 'greek'], variable: '--font-reading', display: 'swap', style: ['normal', 'italic'] });

const description = "Read openly licensed Bible editions and explore ancient writings with every KJV word linked to its Hebrew or Greek original, Strong's concordance and cross-references.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Personal Bible Study & Research`, template: `%s — ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  keywords: ['Bible', 'study', "Strong's concordance", 'cross-references', 'KJV', 'BSB', 'WEB', 'LSV', 'Hebrew', 'Greek'],
  openGraph: {
    title: `${SITE_NAME} — Personal Bible Study & Research`,
    description,
    siteName: SITE_NAME,
    locale: 'en_GB',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  robots: isIndexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' } }
    : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf9f5' },
    { media: '(prefers-color-scheme: dark)', color: '#141210' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className={`${ui.variable} ${reading.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body className="min-h-screen bg-parchment-950 text-parchment-100">
        <JsonLd data={siteGraph(description)} />
        <ReadingProgress />
        <div className="lg:flex">
          <Sidebar />
          <div className="flex-1 min-w-0 flex flex-col min-h-[calc(100dvh-3.5rem)] lg:min-h-screen">
            <StorageNotice />
            <div className="flex-1 [&>main]:w-full [&>main]:mx-auto">{children}</div>
            <Footer />
          </div>
        </div>
        <ScrollToTop />
        <SearchModal />
      </body>
    </html>
  );
}
