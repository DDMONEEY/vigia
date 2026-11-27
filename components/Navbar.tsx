'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BrandLogoMark, ChevronDownGlyph, MenuGlyph } from './BrandMark';

interface MenuItem {
  label: string;
  href: string;
  hint?: string;
}

interface MenuGroup {
  id: string;
  label: string;
  items: MenuItem[];
}

type NavEntry = MenuItem | MenuGroup;

const isGroup = (e: NavEntry): e is MenuGroup => 'items' in e;

const NAV: NavEntry[] = [
  {
    id: 'recursos',
    label: 'Recursos',
    items: [
      { label: 'Bloqueio de pendrive e USB', href: '/recursos/bloqueio-de-pendrive-usb', hint: 'Libere os da empresa, bloqueie o resto' },
      { label: 'Radar de Palavras', href: '/recursos/radar-de-palavras', hint: 'Alerta quando pesquisam termos de risco' },
      { label: 'Monitoramento de home office', href: '/monitoramento-home-office', hint: 'Jornada e produtividade da equipe remota' },
      { label: 'Todos os recursos', href: '/#arquitetura', hint: 'As quatro camadas do eVigia' },
    ],
  },
  { label: 'Simulador', href: '/#simulador' },
  { label: 'Planos', href: '/#planos' },
  {
    id: 'guias',
    label: 'Guias',
    items: [
      { label: 'É legal monitorar funcionários?', href: '/lgpd-monitoramento-de-funcionarios', hint: 'O que dizem a LGPD e a Justiça do Trabalho' },
      { label: 'Modelo de política de uso', href: '/politica-de-uso', hint: 'Política, termo de ciência e comunicado grátis' },
      { label: 'Perguntas frequentes', href: '/#faq', hint: 'Dúvidas técnicas e comerciais' },
    ],
  },
];

const linkCls =
  'whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3ECF8E]';

function Dropdown({ group, open, onOpen, onClose }: { group: MenuGroup; open: boolean; onOpen: () => void; onClose: () => void }) {
  return (
    <div className="relative" onMouseEnter={onOpen} onMouseLeave={onClose}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`menu-${group.id}`}
        onClick={() => (open ? onClose() : onOpen())}
        className={`${linkCls} inline-flex items-center gap-1 ${open ? 'text-[#FAFAFA]' : ''}`}
      >
        {group.label}
        <ChevronDownGlyph className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={`menu-${group.id}`} className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
          <div className="w-[340px] rounded-2xl border border-white/[0.1] bg-[#08090B] p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="block rounded-xl px-3.5 py-3 transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.05] focus-visible:outline-none"
              >
                <span className="block text-[13.5px] font-medium text-[#FAFAFA]">{item.label}</span>
                {item.hint && <span className="mt-0.5 block text-xs text-[#71717A]">{item.hint}</span>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  // Fecha o menu suspenso com Esc ou clique fora
  useEffect(() => {
    if (!openGroup) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenGroup(null);
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [openGroup]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#000000]/92">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] text-[#FAFAFA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3ECF8E]"
        >
          <BrandLogoMark className="h-5 w-5 text-[#FAFAFA]" />
          <span>eVigia</span>
        </Link>

        <nav ref={navRef} aria-label="Principal" className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#A1A1AA]">
          {NAV.map((entry) =>
            isGroup(entry) ? (
              <Dropdown
                key={entry.id}
                group={entry}
                open={openGroup === entry.id}
                onOpen={() => setOpenGroup(entry.id)}
                onClose={() => setOpenGroup((g) => (g === entry.id ? null : g))}
              />
            ) : (
              <Link key={entry.href} href={entry.href} className={linkCls}>
                {entry.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/#comecar"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#FAFAFA] px-4 py-2 text-[13px] font-semibold text-[#000000] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]"
          >
            Começar teste grátis
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/[0.12] text-[#FAFAFA] transition-colors duration-150 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-[#3ECF8E]"
          >
            <MenuGlyph open={menuOpen} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-white/[0.08] bg-[#060608] px-6 py-5">
          <nav aria-label="Menu móvel" className="flex flex-col">
            {NAV.map((entry) =>
              isGroup(entry) ? (
                <div key={entry.id} className="border-b border-white/[0.06] py-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#3ECF8E]">{entry.label}</p>
                  <div className="mt-2 flex flex-col">
                    {entry.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="py-2 text-base text-[#D4D4D8] transition-colors hover:text-[#FAFAFA]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={entry.href}
                  href={entry.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-white/[0.06] py-3.5 text-base text-[#D4D4D8] transition-colors hover:text-[#FAFAFA]"
                >
                  {entry.label}
                </Link>
              )
            )}
            <Link
              href="/#comecar"
              onClick={() => setMenuOpen(false)}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#FAFAFA] px-4 py-2.5 text-sm font-semibold text-[#000000]"
            >
              Começar teste grátis
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
