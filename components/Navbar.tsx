'use client';

import { useState } from 'react';
import { BrandLogoMark, MenuGlyph } from './BrandMark';

const NAV_LINKS = [
  { label: 'Arquitetura', href: '/#arquitetura' },
  { label: 'Simulador', href: '/#simulador' },
  { label: 'Planos', href: '/#planos' },
  { label: 'Política de uso', href: '/politica-de-uso' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#000000]/92">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] text-[#FAFAFA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3ECF8E]"
        >
          <BrandLogoMark className="h-5 w-5 text-[#FAFAFA]" />
          <span>eVigia</span>
        </a>

        <nav
          aria-label="Principal"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#A1A1AA]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3ECF8E]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/#comecar"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#FAFAFA] px-4 py-2 text-[13px] font-semibold text-[#000000] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]"
          >
            Começar teste grátis
          </a>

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
        <div className="md:hidden border-t border-white/[0.08] bg-[#060608] px-6 py-5">
          <nav aria-label="Menu móvel" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-2 text-base text-[#D4D4D8] transition-colors hover:text-[#FAFAFA]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/#comecar"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#FAFAFA] px-4 py-2.5 text-sm font-semibold text-[#000000]"
            >
              Começar teste grátis
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
