'use client';

import { useState } from 'react';
import { HERO_MODES, HeroCubeMode } from '@/lib/evigia-data';
import dynamic from 'next/dynamic';

// A cena 3D (three.js) carrega depois do texto, sem travar a abertura da página.
const NetworkCoreCanvas = dynamic(
  () => import('./NetworkCoreCanvas').then((m) => m.NetworkCoreCanvas),
  {
    ssr: false,
    loading: () => <div aria-hidden="true" className="h-[340px] w-full sm:h-[430px] lg:h-[490px]" />,
  }
);
import { ArrowRightGlyph } from './BrandMark';

export function Hero3DMonolith() {
  const [mode, setMode] = useState<HeroCubeMode>('usb');
  const activeMode = HERO_MODES.find((m) => m.id === mode) ?? HERO_MODES[0];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.08] bg-[#000000]"
    >
      {/* Architectural hairline backdrop + subtle top ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-obsidian-grid [mask-image:radial-gradient(ellipse_70%_60%_at_68%_42%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[560px] w-[720px] rounded-full opacity-20 blur-[140px]"
        style={{
          background:
            mode === 'radar'
              ? 'radial-gradient(circle, #F59E0B 0%, transparent 70%)'
              : mode === 'antiburla'
                ? 'radial-gradient(circle, #38BDF8 0%, transparent 70%)'
                : 'radial-gradient(circle, #3ECF8E 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 pt-12 pb-20 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left column: Stark Resend typography & clear value proposition */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
              Software de monitoramento de funcionários · Windows
            </p>

            <h1 className="mt-5 bg-gradient-to-b from-[#FFFFFF] via-[#FAFAFA] to-[#A1A1AA] bg-clip-text text-[clamp(2.5rem,4.6vw,4.1rem)] font-semibold leading-[1.04] tracking-[-0.038em] text-transparent">
              Controle real sobre cada computador da sua operação.
            </h1>

            <p className="mt-6 max-w-[50ch] text-[16px] leading-[1.68] text-[#A1A1AA]">
              Bloqueie pendrives não autorizados antes que dados saiam,
              intercepte buscas de risco no minuto em que acontecem e enxergue a
              produtividade real sem depender de achismos.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#comecar"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-6 py-3 text-sm font-semibold text-[#000000] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]"
              >
                <span>Liberar 7 dias grátis</span>
                <ArrowRightGlyph className="h-4 w-4" />
              </a>

              <a
                href="#arquitetura"
                className="inline-flex items-center justify-center rounded-lg border border-white/[0.14] bg-white/[0.02] px-6 py-3 text-sm font-medium text-[#FAFAFA] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white/[0.28] hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]"
              >
                Explorar arquitetura
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-6 text-xs text-[#71717A]">
              <span>A partir de R$ 19,90/máquina</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Sem cartão no teste</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Gestores ilimitados</span>
            </div>
          </div>

          {/* Right column: Unobstructed 3D WebGL Obsidian Monolith + Bottom Mode Dock */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#040406]">
              {/* Pure unobstructed 3D viewport */}
              <div className="relative">
                <NetworkCoreCanvas mode={mode} />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]"
                >
                  <span>eVigia · Sentinela</span>
                  <span className="flex items-center gap-1.5 text-[#FAFAFA]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#EF4444]" />
                    Ao vivo
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]"
                >
                  <span>
                    Modo:{' '}
                    <span
                      className={
                        mode === 'radar'
                          ? 'text-[#F59E0B]'
                          : mode === 'antiburla'
                            ? 'text-[#38BDF8]'
                            : 'text-[#3ECF8E]'
                      }
                    >
                      {activeMode.label}
                    </span>
                  </span>
                  <span className="hidden sm:inline">Mova o cursor</span>
                </div>
              </div>

              {/* Clean bottom control dock below the 3D scene (zero canvas occlusion) */}
              <div className="border-t border-white/[0.08] bg-[#08090B] p-4 sm:p-5">
                <div
                  role="tablist"
                  aria-label="Camadas do núcleo 3D eVigia"
                  className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#030304] p-1"
                >
                  {HERO_MODES.map((item) => {
                    const selected = item.id === mode;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setMode(item.id)}
                        className={`rounded-lg px-1.5 py-2 text-[11px] leading-tight font-medium sm:px-2.5 sm:text-xs sm:whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#3ECF8E] ${
                          selected
                            ? 'bg-[#FAFAFA] text-[#000000]'
                            : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <p
                      data-testid="hero-mode-title"
                      className="text-sm font-medium text-[#FAFAFA]"
                    >
                      {activeMode.telemetryTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      {activeMode.telemetryLine}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-xs ${
                      mode === 'radar'
                        ? 'text-[#F59E0B]'
                        : mode === 'antiburla'
                          ? 'text-[#38BDF8]'
                          : 'text-[#3ECF8E]'
                    }`}
                  >
                    {activeMode.metric}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
