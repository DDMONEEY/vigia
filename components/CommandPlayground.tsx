'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { SANDBOX_SCENARIOS, SandboxScenario } from '@/lib/evigia-data';
import { calculateUnproductiveCost, formatBRL } from '@/lib/evigia-calc';

export function CommandPlayground() {
  const [selectedId, setSelectedId] = useState<SandboxScenario['id']>('usb');
  const [people, setPeople] = useState(10);
  const [hourlyCost, setHourlyCost] = useState(20);
  const [minutesPerDay, setMinutesPerDay] = useState(90);

  const scenario =
    SANDBOX_SCENARIOS.find((s) => s.id === selectedId) ?? SANDBOX_SCENARIOS[0];

  const roi = calculateUnproductiveCost({
    people,
    hourlyCost,
    unproductiveMinutesPerDay: minutesPerDay,
  });

  return (
    <section
      id="simulador"
      className="border-b border-white/[0.08] bg-[#050507] py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.04em] text-[#3ECF8E]">
            Simulação operacional e impacto financeiro
          </p>
          <h2 className="mt-3 text-[clamp(1.9rem,3.2vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-[#FAFAFA]">
            Teste a resposta do sistema e calcule o custo invisível.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Interactive Incident Replay Console */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#090A0D] p-7 sm:p-8 lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#A1A1AA]">
                Selecione um evento real de expediente para simular
              </p>

              <div
                role="tablist"
                aria-label="Cenários de incidente"
                className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {SANDBOX_SCENARIOS.map((item) => {
                  const active = item.id === scenario.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedId(item.id)}
                      className={`rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#3ECF8E] ${
                        active
                          ? 'border-[#3ECF8E]/55 bg-[#0A1712] text-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050507] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]'
                      }`}
                    >
                      <span className="block font-mono text-[11px] text-[#71717A]">
                        {item.time} · {item.department}
                      </span>
                      <span className="mt-1 block text-sm">
                        {item.buttonLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={scenario.id}
                initial={{ opacity: 0.25, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className="mt-6 space-y-4"
              >
                <div className="rounded-xl border border-white/[0.08] bg-[#050507] p-4">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#71717A]">
                    <span>{scenario.machine}</span>
                    <span>{scenario.time}</span>
                  </div>
                  <p
                    data-testid="sandbox-trigger-text"
                    className="mt-2 text-sm font-medium text-[#FAFAFA]"
                  >
                    {scenario.triggerText}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-[#0A0809] p-4">
                    <p className="font-mono text-[11px] text-[#F87171]">
                      Sem proteção ativa
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                      {scenario.unprotectedOutcome}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#3ECF8E]/30 bg-[#07130E] p-4">
                    <p className="font-mono text-[11px] text-[#3ECF8E]">
                      Com o eVigia
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#E4E4E7]">
                      {scenario.evigiaAction}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-[#3ECF8E]">
                      {scenario.evigiaMeta}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right: Hidden Unproductive Cost Calculator */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#090A0D] p-7 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-[#71717A]">
                Estimativa de tempo improdutivo
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                Quanto custa não enxergar a jornada?
              </h3>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-people" className="text-[#D4D4D8]">
                      Computadores na equipe
                    </label>
                    <output
                      htmlFor="roi-people"
                      className="font-mono text-sm tabular-nums text-[#FAFAFA]"
                    >
                      {people}
                    </output>
                  </div>
                  <input
                    id="roi-people"
                    type="range"
                    min={1}
                    max={100}
                    step={1}
                    value={people}
                    onChange={(e) => setPeople(Number(e.target.value))}
                    className="evigia-slider mt-2.5"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-hourly" className="text-[#D4D4D8]">
                      Custo médio por hora
                    </label>
                    <output
                      htmlFor="roi-hourly"
                      className="font-mono text-sm tabular-nums text-[#FAFAFA]"
                    >
                      R$ {hourlyCost}
                    </output>
                  </div>
                  <input
                    id="roi-hourly"
                    type="range"
                    min={10}
                    max={120}
                    step={2}
                    value={hourlyCost}
                    onChange={(e) => setHourlyCost(Number(e.target.value))}
                    className="evigia-slider mt-2.5"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="roi-minutes" className="text-[#D4D4D8]">
                      Tempo improdutivo diário
                    </label>
                    <output
                      htmlFor="roi-minutes"
                      className="font-mono text-sm tabular-nums text-[#FAFAFA]"
                    >
                      {roi.formattedDuration}
                    </output>
                  </div>
                  <input
                    id="roi-minutes"
                    type="range"
                    min={15}
                    max={240}
                    step={15}
                    value={minutesPerDay}
                    onChange={(e) => setMinutesPerDay(Number(e.target.value))}
                    className="evigia-slider mt-2.5"
                  />
                </div>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-white/[0.08] bg-[#050507] p-5">
              <p className="text-xs text-[#A1A1AA]">
                Desperdício estimado por mês (21 dias úteis)
              </p>
              <p
                data-testid="roi-monthly-cost"
                className="mt-1.5 font-mono text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[#F59E0B]"
              >
                {formatBRL(roi.monthlyUnproductiveCost, false)}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs">
                <span className="text-[#A1A1AA]">
                  eVigia Profissional ({people} máq.)
                </span>
                <strong className="font-mono font-semibold tabular-nums text-[#3ECF8E]">
                  {formatBRL(roi.profissionalMonthlyCost)}/mês
                </strong>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-[#71717A]">
                Projeção matemática baseada nos valores selecionados acima.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
