'use client';

import { useState } from 'react';
import {
  DEPLOYMENT_STAGES,
  INDUSTRY_LENSES,
  TECHNICAL_COMPARISON,
} from '@/lib/evigia-data';

export function EnterpriseMatrix() {
  const [selectedIndustry, setSelectedIndustry] = useState(
    INDUSTRY_LENSES[0].id
  );
  const currentLens =
    INDUSTRY_LENSES.find((item) => item.id === selectedIndustry) ??
    INDUSTRY_LENSES[0];

  return (
    <section className="border-b border-white/[0.08] bg-[#000000] py-24 lg:py-28">
      <div className="mx-auto max-w-[1200px] px-6 space-y-24">
        {/* Deployment stages */}
        <div>
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
              Implantação direta
            </p>
            <h2 className="mt-3 text-[clamp(1.85rem,3vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-[#FAFAFA]">
              Da instalação ao primeiro alerta em minutos.
            </h2>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
            {DEPLOYMENT_STAGES.map((stage) => (
              <li
                key={stage.number}
                className="flex flex-col justify-between bg-[#08090B] p-7 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#3ECF8E]">{stage.number}</span>
                    <span className="text-[#71717A]">{stage.meta}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {stage.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive Industry Lens */}
        <div className="rounded-2xl border border-white/[0.09] bg-[#08090B] p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
                Operações atendidas
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#FAFAFA]">
                Projetado para quem protege informações sensíveis.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Segmentos de operação"
              className="flex flex-wrap gap-1.5"
            >
              {INDUSTRY_LENSES.map((lens) => {
                const active = lens.id === currentLens.id;
                return (
                  <button
                    key={lens.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedIndustry(lens.id)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#3ECF8E] ${
                      active
                        ? 'border-[#3ECF8E]/50 bg-[#0B1712] text-[#FAFAFA]'
                        : 'border-white/[0.08] bg-[#040406] text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {lens.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
            <div className="bg-[#050507] p-6">
              <p className="font-mono text-[11px] text-[#71717A]">
                Risco principal
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                {currentLens.challenge}
              </p>
            </div>
            <div className="bg-[#050507] p-6">
              <p className="font-mono text-[11px] text-[#3ECF8E]">
                Como o eVigia protege
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#FAFAFA]">
                {currentLens.defense}
              </p>
            </div>
            <div className="flex flex-col justify-between bg-[#07110D] p-6">
              <p className="font-mono text-[11px] text-[#3ECF8E]">
                Camada crítica ativada
              </p>
              <p className="mt-3 font-mono text-sm font-medium text-[#FAFAFA]">
                {currentLens.keyLayer}
              </p>
            </div>
          </div>
        </div>

        {/* Technical Comparison Table */}
        <div>
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
              Diferencial técnico
            </p>
            <h2 className="mt-3 text-[clamp(1.85rem,3vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-[#FAFAFA]">
              Onde monitores passivos param, o eVigia bloqueia.
            </h2>
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-white/[0.09] bg-[#08090B]">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0B0C0F]">
                  <th
                    scope="col"
                    className="px-6 py-4 text-xs font-medium text-[#71717A]"
                  >
                    Capacidade
                  </th>
                  <th
                    scope="col"
                    className="w-44 bg-[#091611] px-6 py-4 text-xs font-semibold text-[#3ECF8E]"
                  >
                    eVigia
                  </th>
                  <th
                    scope="col"
                    className="w-52 px-6 py-4 text-xs font-medium text-[#71717A]"
                  >
                    Monitores comuns
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {TECHNICAL_COMPARISON.map((row) => (
                  <tr
                    key={row.capability}
                    className="transition-colors hover:bg-white/[0.015]"
                  >
                    <td className="px-6 py-4 text-[#E4E4E7]">
                      {row.capability}
                    </td>
                    <td className="bg-[#091611]/55 px-6 py-4 font-mono text-xs font-medium text-[#3ECF8E]">
                      {row.evigia}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#71717A]">
                      {row.market}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
