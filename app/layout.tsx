import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { FAQS, PLANS, SITE_URL } from '@/lib/evigia-data';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const TITLE = 'Software de Monitoramento de Funcionários para PMEs | eVigia';
const DESCRIPTION =
  'Monitore a produtividade, bloqueie pendrive, sites e programas e receba alertas na hora. A partir de R$ 19,90 por máquina. Teste grátis por 7 dias.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'eVigia: monitoramento de computadores de funcionários',
    description:
      'Veja tudo. Bloqueie o que importa. Aja na hora. Produtividade, bloqueio de pendrive, sites e programas e alertas em tempo real. Teste grátis por 7 dias.',
    type: 'website',
    locale: 'pt_BR',
    siteName: 'eVigia',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'eVigia: monitoramento de computadores de funcionários',
    description:
      'Veja tudo, bloqueie pendrive, sites e programas e aja na hora com o Radar de Palavras.',
  },
};

export const viewport: Viewport = { themeColor: '#000000' };

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'eVigia',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/assets/apple-touch-icon.png`,
    email: 'contato@evigia.com.br',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: 'eVigia',
    inLanguage: 'pt-BR',
    publisher: { '@id': `${SITE_URL}/#organization` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#software`,
    name: 'eVigia',
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Windows',
    inLanguage: 'pt-BR',
    publisher: { '@id': `${SITE_URL}/#organization` },
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: Math.min(...PLANS.map((p) => p.monthlyPrice)).toFixed(2),
      highPrice: Math.max(...PLANS.map((p) => p.monthlyPrice)).toFixed(2),
      priceCurrency: 'BRL',
      offerCount: PLANS.length,
      url: `${SITE_URL}/#planos`,
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#000000] text-[#FAFAFA] antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        {children}
      </body>
    </html>
  );
}
