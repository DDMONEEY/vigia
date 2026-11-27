'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PLANS } from '@/lib/evigia-data';
import { buildWhatsAppUrl, validateTrialForm } from '@/lib/evigia-calc';
import { ArrowRightGlyph, BrandLogoMark } from './BrandMark';

export function LaunchCtaFooter() {
  const [name, setName] = useState('');
  const [machinesRaw, setMachinesRaw] = useState('12');
  const [selectedPlan, setSelectedPlan] = useState('Profissional');
  const [nameError, setNameError] = useState<string | undefined>();
  const [machinesError, setMachinesError] = useState<string | undefined>();
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateTrialForm(name, machinesRaw, selectedPlan);
    setNameError(res.nameError);
    setMachinesError(res.machinesError);

    if (!res.valid || !res.whatsappUrl) {
      setReadyUrl(null);
      return;
    }

    setReadyUrl(res.whatsappUrl);
  };

  return (
    <>
      <section
        id="comecar"
        className="relative overflow-hidden border-b border-white/[0.08] bg-[#000000] py-24 lg:py-28"
      >
        {/* Resend-inspired obsidian horizon radial beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 left-1/2 h-[380px] w-[900px] -translate-x-1/2 rounded-full opacity-20 blur-[130px]"
          style={{
            background:
              'radial-gradient(ellipse at center, #3ECF8E 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
                Ativação em minutos
              </p>
              <h2 className="mt-3 text-[clamp(2rem,3.5vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#FAFAFA]">
                Coloque sua operação sob proteção ainda hoje.
              </h2>
              <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[#A1A1AA]">
                Informe o tamanho da equipe e o plano desejado. Nosso time
                libera o acesso de 7 dias pelo WhatsApp e acompanha as primeiras
                regras com você.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#71717A]">
                <span>7 dias completos sem cartão</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>~5 min por máquina Windows</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Suporte direto no WhatsApp</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-white/[0.1] bg-[#08090B] p-7 sm:p-9">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                  Solicitar teste de 7 dias
                </h3>

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="cta-name"
                      className="block text-xs font-medium text-[#D4D4D8]"
                    >
                      Seu nome
                    </label>
                    <input
                      id="cta-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (nameError) setNameError(undefined);
                        if (readyUrl) setReadyUrl(null);
                      }}
                      placeholder="Como podemos te chamar?"
                      aria-invalid={Boolean(nameError)}
                      className="mt-2 w-full rounded-lg border border-white/[0.12] bg-[#030304] px-4 py-3 text-sm text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#3ECF8E] focus:outline-none"
                    />
                    {nameError && (
                      <p role="alert" className="mt-1.5 text-xs text-[#F87171]">
                        {nameError}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cta-machines"
                        className="block text-xs font-medium text-[#D4D4D8]"
                      >
                        Quantidade de máquinas
                      </label>
                      <input
                        id="cta-machines"
                        type="number"
                        min={1}
                        max={5000}
                        value={machinesRaw}
                        onChange={(e) => {
                          setMachinesRaw(e.target.value);
                          if (machinesError) setMachinesError(undefined);
                          if (readyUrl) setReadyUrl(null);
                        }}
                        aria-invalid={Boolean(machinesError)}
                        className="mt-2 w-full rounded-lg border border-white/[0.12] bg-[#030304] px-4 py-3 font-mono text-sm tabular-nums text-[#FAFAFA] focus:border-[#3ECF8E] focus:outline-none"
                      />
                      {machinesError && (
                        <p role="alert" className="mt-1.5 text-xs text-[#F87171]">
                          {machinesError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="cta-plan"
                        className="block text-xs font-medium text-[#D4D4D8]"
                      >
                        Plano para testar
                      </label>
                      <select
                        id="cta-plan"
                        value={selectedPlan}
                        onChange={(e) => {
                          setSelectedPlan(e.target.value);
                          if (readyUrl) setReadyUrl(null);
                        }}
                        className="mt-2 w-full rounded-lg border border-white/[0.12] bg-[#030304] px-4 py-3 text-sm text-[#FAFAFA] focus:border-[#3ECF8E] focus:outline-none"
                      >
                        {PLANS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#3ECF8E] px-5 py-3 text-sm font-semibold text-[#000000] transition-colors duration-150 hover:bg-[#52DEA0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]"
                  >
                    <span>Gerar link para o WhatsApp</span>
                    <ArrowRightGlyph className="h-4 w-4" />
                  </button>

                  {readyUrl && (
                    <div
                      role="status"
                      data-testid="cta-ready-box"
                      className="rounded-xl border border-[#3ECF8E]/40 bg-[#081711] p-4"
                    >
                      <p className="text-xs font-medium text-[#FAFAFA]">
                        Solicitação preparada para {name.trim()} — plano{' '}
                        {selectedPlan} ({machinesRaw}{' '}
                        {machinesRaw === '1' ? 'máquina' : 'máquinas'}).
                      </p>
                      <a
                        href={readyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#3ECF8E] underline underline-offset-4 hover:text-[#6EE7B7]"
                      >
                        <span>Abrir conversa no WhatsApp</span>
                        <ArrowRightGlyph className="h-4 w-4" />
                      </a>
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-[#71717A]">
                    Nenhuma mensagem é enviada automaticamente — você revisa e
                    confirma diretamente no WhatsApp.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#000000] py-14">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 gap-10 border-b border-white/[0.08] pb-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <a
                href="#top"
                className="inline-flex items-center gap-2.5 text-base font-semibold tracking-[-0.02em] text-[#FAFAFA]"
              >
                <BrandLogoMark className="h-5 w-5 text-[#FAFAFA]" />
                <span>eVigia</span>
              </a>
              <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-[#71717A]">
                Proteção contra vazamento por USB, Radar de Palavras e
                produtividade real para computadores corporativos Windows.
              </p>
            </div>

            <nav
              aria-label="Rodapé"
              className="flex flex-col gap-2.5 text-sm text-[#A1A1AA] md:col-span-4"
            >
              <p className="font-mono text-xs text-[#71717A]">Navegação</p>
              <a href="#arquitetura" className="hover:text-[#FAFAFA]">
                Arquitetura
              </a>
              <a href="#simulador" className="hover:text-[#FAFAFA]">
                Simulador
              </a>
              <a href="#planos" className="hover:text-[#FAFAFA]">
                Planos
              </a>
              <a href="#conformidade" className="hover:text-[#FAFAFA]">
                Conformidade
              </a>
              <Link href="/politica-de-uso" className="hover:text-[#FAFAFA]">
                Modelo de política de uso
              </Link>
              <Link href="/recursos/bloqueio-de-pendrive-usb" className="hover:text-[#FAFAFA]">
                Bloqueio de pendrive
              </Link>
              <Link href="/recursos/radar-de-palavras" className="hover:text-[#FAFAFA]">
                Radar de Palavras
              </Link>
              <Link href="/monitoramento-home-office" className="hover:text-[#FAFAFA]">
                Monitoramento de home office
              </Link>
              <Link href="/lgpd-monitoramento-de-funcionarios" className="hover:text-[#FAFAFA]">
                É legal monitorar funcionários?
              </Link>
              <a href="#faq" className="hover:text-[#FAFAFA]">
                Dúvidas
              </a>
            </nav>

            <div className="flex flex-col gap-2.5 text-sm text-[#A1A1AA] md:col-span-3">
              <p className="font-mono text-xs text-[#71717A]">Canais</p>
              <a
                href={buildWhatsAppUrl('Olá! Vim pelo site do eVigia.')}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FAFAFA]"
              >
                WhatsApp
              </a>
              <a
                href="mailto:contato@evigia.com.br"
                className="hover:text-[#FAFAFA]"
              >
                contato@evigia.com.br
              </a>
              <a
                href="https://instagram.com/evigia"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FAFAFA]"
              >
                Instagram
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-[#71717A] sm:flex-row sm:items-center">
            <p>© 2026 eVigia. Todos os direitos reservados.</p>
            <p className="font-mono text-[11px]">
              Agente Windows · Painel Web e Celular
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
