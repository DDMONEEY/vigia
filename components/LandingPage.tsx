import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { ArrowRightGlyph, BrandLogoMark } from '@/components/BrandMark';
import { buildWhatsAppUrl } from '@/lib/evigia-calc';
import { SITE_URL } from '@/lib/evigia-data';
import { SEO_PAGES, SEO_LIST, type SeoPage } from '@/lib/seo-pages';

export function LandingPage({ page }: { page: SeoPage }) {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.crumb, item: `${SITE_URL}${page.path}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
  const related = page.related.map((k) => SEO_PAGES[k]).filter(Boolean);

  return (
    <div className="min-h-screen bg-[#000000] text-[#FAFAFA]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar />

      <main>
        {/* Topo */}
        <section className="relative overflow-hidden border-b border-white/[0.08]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-obsidian-grid [mask-image:radial-gradient(ellipse_70%_70%_at_30%_30%,#000_30%,transparent_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-[-10%] h-[480px] w-[640px] rounded-full opacity-20 blur-[140px]"
            style={{ background: 'radial-gradient(circle, #3ECF8E 0%, transparent 70%)' }}
          />
          <div className="relative mx-auto max-w-[1200px] px-6 pt-10 pb-16 lg:pt-14 lg:pb-20">
            <nav aria-label="Trilha" className="font-mono text-[11px] text-[#71717A]">
              <Link href="/" className="hover:text-[#FAFAFA]">Início</Link>
              <span className="mx-2">/</span>
              <span className="text-[#A1A1AA]">{page.crumb}</span>
            </nav>
            <p className="mt-8 font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">{page.eyebrow}</p>
            <h1 className="mt-4 max-w-4xl bg-gradient-to-b from-[#FFFFFF] via-[#FAFAFA] to-[#A1A1AA] bg-clip-text text-[clamp(2.1rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.036em] text-transparent">
              {page.h1}
            </h1>
            <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.7] text-[#A1A1AA]">{page.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/#comecar"
                className="inline-flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-6 py-3 text-sm font-semibold text-[#000000] hover:bg-[#E4E4E7]"
              >
                Testar grátis por 7 dias
                <ArrowRightGlyph className="h-4 w-4" />
              </Link>
              <a
                href={buildWhatsAppUrl(`Olá! Vim pela página "${page.crumb}" do eVigia e quero saber mais.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg border border-white/[0.14] bg-white/[0.02] px-6 py-3 text-sm font-medium text-[#FAFAFA] hover:border-white/[0.28] hover:bg-white/[0.06]"
              >
                Falar no WhatsApp
              </a>
            </div>

            <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
              {page.highlights.map((h) => (
                <li key={h.label} className="bg-[#08090B] p-6">
                  <p className="text-sm font-semibold text-[#3ECF8E]">{h.label}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{h.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Conteúdo */}
        <section className="mx-auto max-w-[1200px] px-6 py-20">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <article className="space-y-14 lg:col-span-8">
              {page.sections.map((s) => (
                <div key={s.h2}>
                  <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-[1.15] tracking-[-0.025em]">{s.h2}</h2>
                  {s.paras?.map((p, i) => (
                    <p key={i} className="mt-4 text-[16px] leading-[1.75] text-[#B4B4BC]">{p}</p>
                  ))}
                  {s.bullets && (
                    <ul className="mt-5 space-y-3">
                      {s.bullets.map((b, i) => (
                        <li key={i} className="flex gap-3 text-[15.5px] leading-[1.65] text-[#D4D4D8]">
                          <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#3ECF8E]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {page.steps && (
                <div>
                  <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-[-0.025em]">Como começar</h2>
                  <ol className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
                    {page.steps.map((st, i) => (
                      <li key={st.title} className="bg-[#08090B] p-6">
                        <span className="font-mono text-xs text-[#3ECF8E]">0{i + 1}</span>
                        <p className="mt-3 font-semibold">{st.title}</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{st.text}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Perguntas */}
              <div>
                <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-[-0.025em]">Perguntas frequentes</h2>
                <div className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {page.faq.map((f) => (
                    <details key={f.q} className="group py-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[15px] font-medium text-[#FAFAFA] [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <span aria-hidden="true" className="text-[#71717A] transition-transform group-open:rotate-45 group-open:text-[#3ECF8E]">+</span>
                      </summary>
                      <p className="mt-3 pr-8 text-sm leading-relaxed text-[#A1A1AA]">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </article>

            {/* Lateral */}
            <aside className="lg:col-span-4">
              <div className="space-y-5 lg:sticky lg:top-24">
                <div className="rounded-2xl border border-[#3ECF8E]/30 bg-[#07130E] p-6">
                  <p className="text-base font-semibold">Teste grátis por 7 dias</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    Sem cartão e sem fidelidade. A partir de R$ 19,90 por máquina, com gestores ilimitados.
                  </p>
                  {page.plan && <p className="mt-3 font-mono text-xs text-[#3ECF8E]">{page.plan}</p>}
                  <Link
                    href="/#comecar"
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#3ECF8E] px-5 py-2.5 text-sm font-semibold text-[#000000] hover:bg-[#52DEA0]"
                  >
                    Liberar meu teste
                    <ArrowRightGlyph className="h-4 w-4" />
                  </Link>
                  <Link href="/#planos" className="mt-3 block text-center text-xs text-[#A1A1AA] underline underline-offset-4 hover:text-[#FAFAFA]">
                    Ver planos e preços
                  </Link>
                </div>
                <div className="rounded-2xl border border-white/[0.09] bg-[#08090B] p-6">
                  <p className="text-sm font-semibold">Modelo grátis de política de uso</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">Política, termo de ciência e comunicado à equipe, prontos para baixar.</p>
                  <Link href="/politica-de-uso" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3ECF8E] hover:text-[#6EE7B7]">
                    Gerar meus documentos
                    <ArrowRightGlyph className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Relacionados */}
        <section className="border-t border-white/[0.08] bg-[#050507] py-16">
          <div className="mx-auto max-w-[1200px] px-6">
            <p className="font-mono text-xs text-[#3ECF8E]">Continue lendo</p>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.path}
                  href={r.path}
                  className="group rounded-2xl border border-white/[0.09] bg-[#08090B] p-6 transition-colors hover:border-[#3ECF8E]/40"
                >
                  <p className="font-mono text-[11px] text-[#71717A]">{r.eyebrow}</p>
                  <p className="mt-2 font-semibold leading-snug group-hover:text-[#3ECF8E]">{r.crumb}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-[#A1A1AA]">{r.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-5 px-6 text-sm text-[#71717A] md:flex-row md:items-center">
          <Link href="/" className="inline-flex items-center gap-2.5 font-semibold text-[#FAFAFA]">
            <BrandLogoMark className="h-5 w-5 text-[#FAFAFA]" />
            eVigia
          </Link>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-2">
            {SEO_LIST.map((p) => (
              <Link key={p.path} href={p.path} className="hover:text-[#FAFAFA]">{p.crumb}</Link>
            ))}
            <Link href="/politica-de-uso" className="hover:text-[#FAFAFA]">Modelo de política de uso</Link>
            <Link href="/#planos" className="hover:text-[#FAFAFA]">Planos</Link>
          </nav>
        </div>
      </footer>
      <WhatsAppFloat />
    </div>
  );
}

/** Metadados padrão de uma página de conteúdo. */
export function landingMetadata(page: SeoPage) {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      title: page.title.replace(' | eVigia', ''),
      description: page.description,
      url: page.path,
      type: 'article' as const,
      locale: 'pt_BR',
      siteName: 'eVigia',
    },
  };
}
