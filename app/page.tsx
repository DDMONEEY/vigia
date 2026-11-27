import { Navbar } from '@/components/Navbar';
import { Hero3DMonolith } from '@/components/Hero3DMonolith';
import { BentoArchitecture } from '@/components/BentoArchitecture';
import { CommandPlayground } from '@/components/CommandPlayground';
import { EnterpriseMatrix } from '@/components/EnterpriseMatrix';
import { PricingAndGovernance } from '@/components/PricingAndGovernance';
import { LaunchCtaFooter } from '@/components/LaunchCtaFooter';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { FAQS, PLANS, SITE_URL } from '@/lib/evigia-data';

const DESCRIPTION =
  'Monitore a produtividade, bloqueie pendrive, sites e programas e receba alertas na hora. A partir de R$ 19,90 por máquina. Teste grátis por 7 dias.';

const homeJsonLd = [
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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#FAFAFA]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar />
      <main>
        <Hero3DMonolith />
        <BentoArchitecture />
        <CommandPlayground />
        <EnterpriseMatrix />
        <PricingAndGovernance />
        <LaunchCtaFooter />
      </main>
      <WhatsAppFloat />
    </div>
  );
}
