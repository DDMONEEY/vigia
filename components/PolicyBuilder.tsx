'use client';

import { useMemo, useState } from 'react';
import {
  DEFAULT_FIELDS,
  DocModel,
  MONITOR_ITEMS,
  PolicyFields,
  buildNotice,
  buildPolicy,
  buildTerm,
  docToText,
  docToWordHtml,
} from '@/lib/politica-modelo';

type TabId = 'politica' | 'termo' | 'comunicado';

const TABS: { id: TabId; label: string; file: string }[] = [
  { id: 'politica', label: 'Política de uso', file: 'politica-de-uso-e-monitoramento' },
  { id: 'termo', label: 'Termo de ciência', file: 'termo-de-ciencia' },
  { id: 'comunicado', label: 'Comunicado à equipe', file: 'comunicado-a-equipe' },
];

/** Marca d'água do eVigia: escudo com olho + nome, repetidos em diagonal. */
function Watermark() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden print:fixed print:inset-0">
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="evigia-wm" width="300" height="190" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
            <g transform="translate(40 70)" opacity="0.09">
              <g transform="scale(2.1)">
                <path d="M12 2.75L4.25 5.85V11.6C4.25 16.25 7.55 20.15 12 21.45C16.45 20.15 19.75 16.25 19.75 11.6V5.85L12 2.75Z" fill="none" stroke="#18181B" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M7.75 12C9 9.95 10.45 9 12 9C13.55 9 15 9.95 16.25 12C15 14.05 13.55 15 12 15C10.45 15 9 14.05 7.75 12Z" fill="none" stroke="#16A34A" strokeWidth="1.5" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="1.5" fill="#16A34A" />
              </g>
              <text x="62" y="36" fontFamily="Plus Jakarta Sans, Arial, sans-serif" fontSize="34" fontWeight="700" fill="#18181B" letterSpacing="-1">eVigia</text>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#evigia-wm)" />
      </svg>
    </div>
  );
}

const inputCls =
  'mt-1.5 w-full rounded-lg border border-white/[0.12] bg-[#030304] px-3 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#3ECF8E] focus:outline-none';

export function PolicyBuilder() {
  const [fields, setFields] = useState<PolicyFields>(DEFAULT_FIELDS);
  const [tab, setTab] = useState<TabId>('politica');
  const [copied, setCopied] = useState(false);

  const set = <K extends keyof PolicyFields>(key: K, value: PolicyFields[K]) =>
    setFields((prev) => ({ ...prev, [key]: value }));

  const doc: DocModel = useMemo(() => {
    if (tab === 'termo') return buildTerm(fields);
    if (tab === 'comunicado') return buildNotice(fields);
    return buildPolicy(fields);
  }, [fields, tab]);

  const fileBase = TABS.find((t) => t.id === tab)?.file ?? 'documento';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(docToText(doc));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const downloadWord = () => {
    const blob = new Blob(['﻿', docToWordHtml(doc)], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileBase}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Formulário */}
      <aside className="print:hidden lg:col-span-4">
        <div className="rounded-2xl border border-white/[0.09] bg-[#08090B] p-6 lg:sticky lg:top-24">
          <p className="font-mono text-xs text-[#3ECF8E]">Passo 1 · Dados da empresa</p>
          <div className="mt-4 space-y-4">
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Razão social
              <input className={inputCls} value={fields.empresa} onChange={(e) => set('empresa', e.target.value)} placeholder="Ex.: Contabilidade Silva Ltda." />
            </label>
            <label className="block text-xs font-medium text-[#D4D4D8]">
              CNPJ
              <input className={inputCls} value={fields.cnpj} onChange={(e) => set('cnpj', e.target.value)} placeholder="00.000.000/0001-00" />
            </label>
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Cidade
              <input className={inputCls} value={fields.cidade} onChange={(e) => set('cidade', e.target.value)} placeholder="Ex.: Maringá-PR" />
            </label>
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Canal para dúvidas e pedidos sobre dados
              <input className={inputCls} value={fields.contato} onChange={(e) => set('contato', e.target.value)} placeholder="Ex.: rh@suaempresa.com.br" />
            </label>
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Quem pode ver as informações
              <input className={inputCls} value={fields.quemAcessa} onChange={(e) => set('quemAcessa', e.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Guardar por (dias)
                <input className={inputCls} inputMode="numeric" value={fields.retencao} onChange={(e) => set('retencao', e.target.value.replace(/\D/g, '').slice(0, 4))} />
              </label>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Início
                <input className={inputCls} value={fields.vigencia} onChange={(e) => set('vigencia', e.target.value)} placeholder="01/02/2027" />
              </label>
            </div>
            <label className="block text-xs font-medium text-[#D4D4D8]">
              Quando monitorar
              <select className={inputCls} value={fields.horario} onChange={(e) => set('horario', e.target.value as PolicyFields['horario'])}>
                <option value="sempre">Sempre que o computador estiver em uso</option>
                <option value="expediente">Só no horário de expediente</option>
              </select>
            </label>
          </div>

          <p className="mt-7 font-mono text-xs text-[#3ECF8E]">Passo 2 · Recursos que você vai ativar</p>
          <p className="mt-1 text-xs text-[#71717A]">Deixe marcado só o que a sua empresa realmente usar.</p>
          <div className="mt-3 space-y-2">
            {MONITOR_ITEMS.map((item) => (
              <label key={item.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/[0.07] bg-[#050507] px-3 py-2 text-sm text-[#D4D4D8] hover:border-white/[0.16]">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#3ECF8E]"
                  checked={fields.itens[item.id]}
                  onChange={(e) => set('itens', { ...fields.itens, [item.id]: e.target.checked })}
                />
                {item.label}
              </label>
            ))}
          </div>
        </div>
      </aside>

      {/* Documento */}
      <section className="lg:col-span-8">
        <div className="print:hidden flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Documentos" className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.1] bg-[#0A0B0E] p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${tab === t.id ? 'bg-[#FAFAFA] text-[#000000]' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="rounded-lg border border-white/[0.14] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.28]">
              {copied ? 'Copiado!' : 'Copiar texto'}
            </button>
            <button type="button" onClick={downloadWord} className="rounded-lg border border-white/[0.14] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.28]">
              Baixar para Word
            </button>
            <button type="button" onClick={() => window.print()} className="rounded-lg bg-[#3ECF8E] px-3.5 py-2 text-xs font-semibold text-[#000000] hover:bg-[#52DEA0]">
              Imprimir ou salvar PDF
            </button>
          </div>
        </div>

        <article className="relative isolate mt-5 overflow-hidden rounded-2xl bg-[#FAFAFA] px-7 py-9 text-[#18181B] shadow-[0_30px_80px_-40px_rgba(62,207,142,0.35)] sm:px-12 sm:py-12 print:mt-0 print:overflow-visible print:rounded-none print:bg-transparent print:p-0 print:shadow-none">
          <Watermark />
          <div className="relative z-10">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#09090B] sm:text-2xl">{doc.title}</h2>
          {doc.subtitle && <p className="mt-1 text-sm text-[#52525B]">{doc.subtitle}</p>}
          <div className="mt-7 space-y-5 text-[14.5px] leading-relaxed">
            {doc.sections.map((s, i) => (
              <div key={i}>
                {s.title && <h3 className="mb-2 text-[15px] font-semibold text-[#09090B]">{s.title}</h3>}
                {s.paras?.map((p, j) => (
                  <p key={j} className="mt-2 first:mt-0">{p}</p>
                ))}
                {s.items && (
                  <ul className="mt-2 list-disc space-y-1.5 pl-5">
                    {s.items.map((it, j) => (
                      <li key={j}>{it}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {doc.signatures && (
              <div className="grid grid-cols-1 gap-10 pt-10 sm:grid-cols-2">
                {doc.signatures.map((sig) => (
                  <div key={sig} className="border-t border-[#18181B] pt-2 text-sm text-[#3F3F46]">{sig}</div>
                ))}
              </div>
            )}
          </div>
          <p className="mt-10 border-t border-[#E4E4E7] pt-4 text-xs text-[#71717A]">
            Modelo fornecido pelo eVigia. Revise com o jurídico da sua empresa antes de usar. Não constitui aconselhamento jurídico.
          </p>
          </div>
        </article>
      </section>
    </div>
  );
}
