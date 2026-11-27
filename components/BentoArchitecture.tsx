'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'motion/react';
import { DEPARTMENT_PROFILES } from '@/lib/evigia-data';
import { SpotlightTiltCard } from './SpotlightTiltCard';

interface UsbEntry {
  id: string;
  label: string;
  hardware: string;
  authorized: boolean;
}

const INITIAL_USB: UsbEntry[] = [
  { id: 'u1', label: 'Kingston DataTraveler', hardware: 'Patrimônio #014', authorized: true },
  { id: 'u2', label: 'SanDisk Ultra 64GB', hardware: 'Não cadastrado', authorized: false },
  { id: 'u3', label: 'HD Externo Seagate', hardware: 'Não cadastrado', authorized: false },
  { id: 'u4', label: 'Smartphone via USB', hardware: 'Mídia MTP', authorized: false },
];

const INITIAL_TERMS = [
  'exportar clientes',
  'tabela de preços',
  'nome do concorrente',
  'apostas',
];

export function BentoArchitecture() {
  const [usbList, setUsbList] = useState<UsbEntry[]>(INITIAL_USB);
  const [terms, setTerms] = useState<string[]>(INITIAL_TERMS);
  const [termInput, setTermInput] = useState('');
  const [radarFeed, setRadarFeed] = useState<
    { id: string; query: string; station: string; time: string }[]
  >([
    { id: 'r1', query: 'como exportar lista de clientes', station: 'PC-VENDAS-05', time: '11:40' },
    { id: 'r2', query: 'tabela de preços pdf', station: 'PC-COMERCIAL-03', time: '14:22' },
  ]);
  const [signalMode, setSignalMode] = useState<'humano' | 'artificial'>('artificial');
  const [activeDeptId, setActiveDeptId] = useState(DEPARTMENT_PROFILES[0].id);

  const activeDept =
    DEPARTMENT_PROFILES.find((d) => d.id === activeDeptId) ??
    DEPARTMENT_PROFILES[0];

  const blockedCount = usbList.filter((u) => !u.authorized).length;

  const toggleUsb = (id: string) => {
    setUsbList((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, authorized: !entry.authorized } : entry
      )
    );
  };

  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = termInput.trim().toLowerCase();
    if (!clean) return;
    if (!terms.includes(clean)) {
      setTerms((prev) => [clean, ...prev].slice(0, 8));
    }
    const now = new Date();
    const hhmm = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
    setRadarFeed((prev) => [
      { id: `r-${Date.now()}`, query: clean, station: 'PC-TESTE-01', time: hhmm },
      ...prev.slice(0, 2),
    ]);
    setTermInput('');
  };

  return (
    <section
      id="arquitetura"
      className="border-b border-white/[0.08] bg-[#000000] py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
            Arquitetura de defesa
          </p>
          <h2 className="mt-3 text-[clamp(1.9rem,3.2vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-[#FAFAFA]">
            Quatro camadas trabalhando no mesmo painel.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
            Em vez de relatórios passivos no fim do mês, o eVigia combina
            bloqueio físico, monitoramento preventivo e auditoria real em tempo
            de execução.
          </p>
        </div>

        {/* Asymmetric 12-col Supabase-style interactive 3D tilt Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1 (7-col): USB Physical Firewall */}
          <SpotlightTiltCard className="p-7 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#71717A]">01 · Camada física</p>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                  Firewall de portas USB e pendrives
                </h3>
                <p className="mt-2 max-w-[50ch] text-sm leading-relaxed text-[#A1A1AA]">
                  Cadastre os pendrives oficiais da empresa e bloqueie qualquer
                  dispositivo desconhecido automaticamente, com aviso imediato.
                </p>
                <Link
                  href="/recursos/bloqueio-de-pendrive-usb"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3ECF8E] hover:text-[#6EE7B7]"
                >
                  Saiba mais sobre o bloqueio de pendrive →
                </Link>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#3ECF8E]">
                {blockedCount} bloqueados
              </span>
            </div>

            <div className="mt-6 divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-[#050507]">
              {usbList.map((device) => (
                <div
                  key={device.id}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#FAFAFA]">
                      {device.label}
                    </p>
                    <p className="font-mono text-[11px] text-[#71717A]">
                      {device.hardware}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleUsb(device.id)}
                    aria-label={`Alternar política de ${device.label}`}
                    className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#3ECF8E] ${
                      device.authorized
                        ? 'border-[#3ECF8E]/40 bg-[#3ECF8E]/10 text-[#3ECF8E] hover:bg-[#3ECF8E]/20'
                        : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#F87171] hover:bg-[#EF4444]/20'
                    }`}
                  >
                    {device.authorized ? 'Autorizado' : 'Bloqueado'}
                  </button>
                </div>
              ))}
            </div>
          </SpotlightTiltCard>

          {/* Card 2 (5-col): Keyword Radar */}
          <SpotlightTiltCard className="flex flex-col justify-between p-7 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-[#71717A]">02 · Prevenção ativa</p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                Radar de Palavras
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                Cadastre termos sensíveis e receba alertas no mesmo minuto em
                que forem pesquisados na web.
              </p>
              <Link
                href="/recursos/radar-de-palavras"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3ECF8E] hover:text-[#6EE7B7]"
                >
                Saiba mais sobre o Radar de Palavras →
              </Link>

              <form onSubmit={handleAddTerm} className="mt-5 flex gap-2">
                <label htmlFor="bento-radar-input" className="sr-only">
                  Testar termo no Radar de Palavras
                </label>
                <input
                  id="bento-radar-input"
                  type="text"
                  value={termInput}
                  onChange={(e) => setTermInput(e.target.value)}
                  placeholder="Adicionar e testar termo..."
                  className="min-w-0 flex-1 rounded-lg border border-white/[0.12] bg-[#040406] px-3 py-2 font-mono text-xs text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#3ECF8E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-[#000000] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E4E4E7]"
                >
                  Testar
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[#71717A]">
                {terms.slice(0, 5).map((t) => (
                  <span key={t}>“{t}”</span>
                ))}
              </div>
            </div>

            <ul
              data-testid="bento-radar-feed"
              className="mt-5 space-y-2 border-t border-white/[0.07] pt-4"
            >
              {radarFeed.slice(0, 2).map((evt) => (
                <li
                  key={evt.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#050507] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-[#FAFAFA]">
                      “{evt.query}”
                    </p>
                    <p className="font-mono text-[11px] text-[#71717A]">
                      {evt.station}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#F59E0B]">
                    {evt.time}
                  </span>
                </li>
              ))}
            </ul>
          </SpotlightTiltCard>

          {/* Card 3 (5-col): Anti-burla & Real Productivity */}
          <SpotlightTiltCard className="flex flex-col justify-between p-7 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-[#71717A]">03 · Telemetria fiel</p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                Motor Anti-burla
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                Detecta mexedor de mouse, tecla presa e padrões repetitivos.
                Tempo ocioso não se disfarça de produtivo.
              </p>

              <div
                role="group"
                aria-label="Comparar sinal de atividade"
                className="mt-5 inline-flex rounded-lg border border-white/[0.1] bg-[#040406] p-1"
              >
                <button
                  type="button"
                  onClick={() => setSignalMode('artificial')}
                  aria-pressed={signalMode === 'artificial'}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    signalMode === 'artificial'
                      ? 'bg-[#FAFAFA] text-[#000000]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  Mexedor de mouse
                </button>
                <button
                  type="button"
                  onClick={() => setSignalMode('humano')}
                  aria-pressed={signalMode === 'humano'}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    signalMode === 'humano'
                      ? 'bg-[#FAFAFA] text-[#000000]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  Trabalho real
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#040406] p-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#A1A1AA]">
                  {signalMode === 'artificial'
                    ? 'Padrão mecânico detectado'
                    : 'Interação orgânica validada'}
                </span>
                <span
                  className={
                    signalMode === 'artificial'
                      ? 'text-[#F59E0B]'
                      : 'text-[#3ECF8E]'
                  }
                >
                  {signalMode === 'artificial' ? 'Ocioso' : 'Produtivo'}
                </span>
              </div>

              {/* Clean geometric SVG signal trace */}
              <svg
                viewBox="0 0 320 72"
                fill="none"
                role="img"
                aria-label={
                  signalMode === 'artificial'
                    ? 'Onda repetitiva de movimento artificial de mouse'
                    : 'Onda irregular de trabalho humano produtivo'
                }
                className="mt-3 h-16 w-full"
              >
                <line
                  x1="0"
                  y1="36"
                  x2="320"
                  y2="36"
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="4 4"
                />
                {signalMode === 'artificial' ? (
                  <path
                    d="M0 36 L20 18 L40 54 L60 18 L80 54 L100 18 L120 54 L140 18 L160 54 L180 18 L200 54 L220 18 L240 54 L260 18 L280 54 L300 18 L320 36"
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M0 44 C18 40, 26 14, 48 22 C66 28, 76 52, 98 30 C116 12, 134 16, 152 38 C170 54, 188 18, 212 20 C236 22, 248 48, 272 26 C290 12, 304 28, 320 20"
                    stroke="#3ECF8E"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </div>
          </SpotlightTiltCard>

          {/* Card 4 (7-col): Granular Rules by Sector + Live Screens */}
          <SpotlightTiltCard className="p-7 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#71717A]">
                  04 · Regras e telas ao vivo
                </p>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                  Políticas por setor, horários e visualização ao vivo
                </h3>
                <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#A1A1AA]">
                  Bloqueie sites e programas por equipe ou pessoa, libere
                  intervalos como o almoço e acompanhe telas e capturas do
                  computador ou celular.
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Políticas por departamento"
              className="mt-5 flex flex-wrap gap-1.5"
            >
              {DEPARTMENT_PROFILES.map((dept) => {
                const selected = dept.id === activeDept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveDeptId(dept.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      selected
                        ? 'border-[#3ECF8E]/50 bg-[#0B1712] text-[#FAFAFA]'
                        : 'border-white/[0.08] bg-[#040406] text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {dept.name}
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activeDept.id}
              initial={{ opacity: 0.25, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-4 rounded-xl border border-white/[0.08] bg-[#050507] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3 text-xs">
                <span className="text-[#D4D4D8]">{activeDept.captureCadence}</span>
                <span className="font-mono text-[#3ECF8E]">
                  {activeDept.liveStatus}
                </span>
              </div>

              <div className="mt-3 divide-y divide-white/[0.06]">
                {activeDept.rules.map((rule) => (
                  <div
                    key={rule.target}
                    className="flex items-center justify-between gap-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[#FAFAFA]">
                        {rule.target}
                      </span>
                      <span className="ml-2 font-mono text-[11px] text-[#71717A]">
                        · {rule.window}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-mono ${
                        rule.tone === 'ok'
                          ? 'text-[#3ECF8E]'
                          : rule.tone === 'warn'
                            ? 'text-[#F59E0B]'
                            : 'text-[#F87171]'
                      }`}
                    >
                      {rule.action}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </SpotlightTiltCard>
        </div>
      </div>
    </section>
  );
}
