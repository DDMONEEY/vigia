'use client';

import { useState } from 'react';
import {
  BillingCycle,
  FAQS,
  GOVERNANCE_PILLARS,
  PLANS,
} from '@/lib/evigia-data';
import {
  buildPlanWhatsAppUrl,
  buildWhatsAppUrl,
  calculateTeamTotals,
  clampNumber,
  formatBRL,
} from '@/lib/evigia-calc';
import { ArrowRightGlyph, ChevronDownGlyph } from './BrandMark';

export function PricingAndGovernance() {
  const [cycle, setCycle] = useState<BillingCycle>('mensal');
  const [machines, setMachines] = useState(10);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const totals = calculateTeamTotals(machines, cycle);

  const handleMachines = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) {
      setMachines(1);
      return;
    }
    setMachines(clampNumber(parsed, 1, 500));
  };

  return (
    <>
      {/* Pricing */}
      <section
        id="planos"
        className="border-b border-white/[0.08] bg-[#050507] py-24 lg:py-28"
      >
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
                Preços transparentes
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,3.2vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-[#FAFAFA]">
                Licença por máquina. Gestores sem limite.
              </h2>
              <p className="mt-4 text-base text-[#A1A1AA]">
                7 dias grátis com todos os recursos do plano escolhido, sem
                cartão e sem fidelidade no ciclo mensal.
              </p>
            </div>

            {/* Unified Billing Cycle + Machine Count Control Bar */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 rounded-xl border border-white/[0.1] bg-[#0A0B0E] px-3.5 py-2">
                <label
                  htmlFor="team-machines-input"
                  className="text-xs font-medium text-[#A1A1AA] whitespace-nowrap"
                >
                  Máquinas
                </label>
                <input
                  id="team-machines-input"
                  type="number"
                  min={1}
                  max={500}
                  value={machines}
                  onChange={(e) => handleMachines(e.target.value)}
                  className="w-16 rounded-md border border-white/[0.12] bg-[#030304] px-2 py-1 text-center font-mono text-xs tabular-nums text-[#FAFAFA] focus:border-[#3ECF8E] focus:outline-none"
                />
              </div>

              <div
                role="group"
                aria-label="Ciclo de cobrança"
                className="inline-flex rounded-xl border border-white/[0.1] bg-[#0A0B0E] p-1"
              >
                <button
                  type="button"
                  onClick={() => setCycle('mensal')}
                  aria-pressed={cycle === 'mensal'}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    cycle === 'mensal'
                      ? 'bg-[#FAFAFA] text-[#000000]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  Mensal
                </button>
                <button
                  type="button"
                  onClick={() => setCycle('anual')}
                  aria-pressed={cycle === 'anual'}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    cycle === 'anual'
                      ? 'bg-[#FAFAFA] text-[#000000]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  Anual (−15%)
                </button>
              </div>
            </div>
          </div>

          {/* 3 Architectural Monolith Pricing Cards */}
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const unit =
                cycle === 'anual' ? plan.annualPrice : plan.monthlyPrice;
              const teamCalc = totals.find((t) => t.id === plan.id);
              const whatsappUrl = buildPlanWhatsAppUrl(
                plan.name,
                cycle,
                machines
              );

              return (
                <article
                  key={plan.id}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-8 ${
                    plan.featured
                      ? 'border-[#3ECF8E]/45 bg-[#08100C]'
                      : 'border-white/[0.09] bg-[#090A0D]'
                  }`}
                >
                  {plan.featured && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3ECF8E] to-transparent"
                    />
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                        {plan.name}
                      </h3>
                      {plan.featured && (
                        <span className="font-mono text-xs text-[#3ECF8E]">
                          Mais escolhido
                        </span>
                      )}
                    </div>

                    <p className="mt-2 min-h-[40px] text-sm leading-relaxed text-[#A1A1AA]">
                      {plan.summary}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="font-mono text-sm text-[#A1A1AA]">
                        R$
                      </span>
                      <span
                        data-testid={`plan-unit-${plan.id}`}
                        className="font-mono text-4xl font-semibold tracking-[-0.03em] tabular-nums text-[#FAFAFA]"
                      >
                        {unit.toFixed(2).replace('.', ',')}
                      </span>
                      <span className="text-xs text-[#71717A]">
                        /máquina/mês
                      </span>
                    </div>

                    <div className="mt-2 space-y-1 font-mono text-xs">
                      <p
                        data-testid={`plan-subtotal-${plan.id}`}
                        className="tabular-nums text-[#D4D4D8]"
                      >
                        Total ({machines}{' '}
                        {machines === 1 ? 'máquina' : 'máquinas'}):{' '}
                        <strong className="text-[#3ECF8E]">
                          {formatBRL(teamCalc?.monthlyTotal ?? 0)}/mês
                        </strong>
                      </p>
                      <p className="min-h-[18px] text-[11px] text-[#71717A]">
                        {cycle === 'anual'
                          ? `${formatBRL(teamCalc?.annualPerMachine ?? 0)}/máquina cobrado no anual`
                          : plan.highlightNote ?? 'Cobrança mensal sem fidelidade'}
                      </p>
                    </div>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E] ${
                        plan.featured
                          ? 'bg-[#3ECF8E] text-[#000000] hover:bg-[#52DEA0]'
                          : 'bg-[#FAFAFA] text-[#000000] hover:bg-[#E4E4E7]'
                      }`}
                    >
                      <span>Iniciar teste de 7 dias</span>
                      <ArrowRightGlyph className="h-4 w-4" />
                    </a>

                    <ul className="mt-7 space-y-3 border-t border-white/[0.08] pt-6">
                      {plan.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm text-[#D4D4D8]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#3ECF8E]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Enterprise >50 machines strip */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#090A0D] px-7 py-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-[#FAFAFA]">
                Operação com mais de 50 máquinas?
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Condição comercial dedicada e implantação assistida pelo nosso
                time.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                'Olá! Tenho mais de 50 máquinas e quero uma proposta do eVigia.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.14] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-[#FAFAFA] whitespace-nowrap shrink-0 transition-colors hover:border-[#3ECF8E]/50 hover:text-[#3ECF8E]"
            >
              <span>Falar com consultor</span>
              <ArrowRightGlyph className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Governance + FAQ */}
      <section
        id="conformidade"
        className="border-b border-white/[0.08] bg-[#000000] py-24 lg:py-28"
      >
        <div className="mx-auto max-w-[1200px] px-6 space-y-24">
          {/* LGPD & Legal Governance */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
                Conformidade e governança
              </p>
              <h2 className="mt-3 text-[clamp(1.85rem,3vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-[#FAFAFA]">
                Transparência jurídica desde o primeiro dia.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                A Justiça do Trabalho respalda a fiscalização de ferramentas
                fornecidas pela empresa quando há ciência prévia e
                proporcionalidade. O eVigia foi desenhado para operar dentro
                desses limites.
              </p>

              <a
                href={buildWhatsAppUrl(
                  'Olá! Quero o modelo de política de uso e termo de ciência do eVigia.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-lg border border-white/[0.14] bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-[#FAFAFA] whitespace-nowrap transition-colors hover:border-white/[0.28] hover:bg-white/[0.06]"
              >
                <span>Solicitar modelo de política de uso</span>
                <ArrowRightGlyph className="h-4 w-4" />
              </a>

              <p className="mt-6 text-xs leading-relaxed text-[#71717A]">
                Os recursos do eVigia apoiam a adequação à LGPD, mas a
                conformidade depende das práticas internas de cada empresa. Este
                material não constitui aconselhamento jurídico.
              </p>
            </div>

            <div className="lg:col-span-7">
              <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
                {GOVERNANCE_PILLARS.map((item) => (
                  <li key={item.index} className="bg-[#08090B] p-7">
                    <span className="font-mono text-xs text-[#3ECF8E]">
                      {item.index}
                    </span>
                    <h3 className="mt-3 text-base font-semibold tracking-[-0.015em] text-[#FAFAFA]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div id="faq" className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
                Perguntas frequentes
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
                Dúvidas técnicas e comerciais
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                Tudo o que você precisa confirmar antes de ativar os 7 dias
                grátis.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${idx}`}
                        onClick={() =>
                          setOpenFaq((prev) => (prev === idx ? null : idx))
                        }
                        className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#3ECF8E] focus-visible:outline-2 focus-visible:outline-[#3ECF8E]"
                      >
                        <span className="text-[15px] font-medium text-[#FAFAFA]">
                          {faq.question}
                        </span>
                        <ChevronDownGlyph
                          className={`h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#3ECF8E]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div
                          id={`faq-panel-${idx}`}
                          className="pb-5 pr-8 text-sm leading-relaxed text-[#A1A1AA]"
                        >
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
