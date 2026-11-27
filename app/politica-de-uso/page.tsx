import Link from 'next/link';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { PolicyBuilder } from '@/components/PolicyBuilder';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { BrandLogoMark } from '@/components/BrandMark';
import { buildWhatsAppUrl } from '@/lib/evigia-calc';

export const metadata: Metadata = {
  title: 'Modelo de Política de Uso e Termo de Ciência Grátis | eVigia',
  description:
    'Gere grátis a política de uso de computadores da empresa, o termo de ciência de monitoramento e o comunicado à equipe, alinhados à LGPD. Baixe em Word ou PDF.',
  alternates: { canonical: '/politica-de-uso' },
  openGraph: {
    title: 'Modelo grátis de política de uso e termo de ciência de monitoramento',
    description: 'Preencha os dados da empresa e baixe a política, o termo de ciência e o comunicado à equipe em Word ou PDF.',
    url: '/politica-de-uso',
    type: 'article',
    locale: 'pt_BR',
    siteName: 'eVigia',
  },
};

const STEPS = [
  { n: '01', title: 'Preencha e ajuste', text: 'Coloque os dados da empresa e marque só os recursos que você vai ativar.' },
  { n: '02', title: 'Revise com o jurídico', text: 'Cada empresa tem particularidades. Valide o texto com seu advogado ou contador.' },
  { n: '03', title: 'Comunique e colete assinaturas', text: 'Envie o comunicado, entregue a política e guarde o termo assinado de cada pessoa.' },
];

export default function PoliticaDeUsoPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#FAFAFA] print:bg-white">
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20 print:p-0">
        <header className="max-w-3xl print:hidden">
          <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">Modelo grátis · LGPD</p>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
            Política de uso e termo de ciência prontos para a sua empresa.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#A1A1AA]">
            Monitorar computadores da empresa é permitido quando a equipe conhece as regras e o monitoramento é proporcional. Estes modelos ajudam a fazer isso do jeito certo: preencha os dados, escolha os recursos e baixe os documentos.
          </p>
        </header>

        <ol className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3 print:hidden">
          {STEPS.map((s) => (
            <li key={s.n} className="bg-[#08090B] p-6">
              <span className="font-mono text-xs text-[#3ECF8E]">{s.n}</span>
              <h2 className="mt-3 text-base font-semibold">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 print:mt-0">
          <PolicyBuilder />
        </div>

        <section className="mt-16 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#3ECF8E]/30 bg-[#07130E] p-7 sm:flex-row sm:items-center print:hidden">
          <div>
            <h2 className="text-lg font-semibold">Pronto para colocar em prática?</h2>
            <p className="mt-1 text-sm text-[#A1A1AA]">Teste o eVigia por 7 dias, sem cartão, e ative só os recursos que a sua política prevê.</p>
          </div>
          <Link href="/#comecar" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#FAFAFA] px-5 py-2.5 text-sm font-semibold text-[#000000] hover:bg-[#E4E4E7]">
            Liberar 7 dias grátis
          </Link>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] py-10 print:hidden">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-4 px-6 text-sm text-[#71717A] sm:flex-row sm:items-center">
          <Link href="/" className="inline-flex items-center gap-2.5 font-semibold text-[#FAFAFA]">
            <BrandLogoMark className="h-5 w-5 text-[#FAFAFA]" />
            eVigia
          </Link>
          <div className="flex gap-5">
            <Link href="/#planos" className="hover:text-[#FAFAFA]">Planos</Link>
            <a href={buildWhatsAppUrl('Olá! Tenho uma dúvida sobre a política de uso do eVigia.')} target="_blank" rel="noopener noreferrer" className="hover:text-[#FAFAFA]">WhatsApp</a>
          </div>
        </div>
      </footer>
      <div className="print:hidden">
        <WhatsAppFloat />
      </div>
    </div>
  );
}
