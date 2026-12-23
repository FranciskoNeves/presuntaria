"use client";

import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "./cart-provider";

export function SiteHeader() {
  const { count, setIsOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="bg-ink px-5 py-2 text-center text-xs font-bold uppercase tracking-[0.16em] text-cream">
        Do produtor para a tua mesa · Pagamento seguro
      </div>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/95 backdrop-blur-lg">
        <div className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label="Presuntaria, página inicial">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-wine font-display text-xl italic text-ink">P</span>
            <span>
              <span className="block font-display text-2xl font-bold leading-none tracking-[-0.04em]">Presuntaria</span>
              <span className="mt-1 block text-xs font-bold uppercase tracking-[0.18em] text-ink/70">Marketplace de produtores</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-bold md:flex" aria-label="Navegação principal">
            <Link href="/produtos" className="hover:text-wine-dark">Presuntos</Link>
            <Link href="/#historia" className="hover:text-wine-dark">A nossa história</Link>
            <Link href="/#fornecedores" className="hover:text-wine-dark">Fornecedores</Link>
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => setIsOpen(true)} className="relative flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-sm font-bold transition hover:border-wine hover:text-wine-dark" aria-label={`Abrir carrinho com ${count} artigos`}>
              <ShoppingBag size={18} />
              <span className="hidden sm:inline">Carrinho</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-wine px-1 text-xs text-ink">{count}</span>
            </button>
            <button onClick={() => setMenuOpen((open) => !open)} className="rounded-full border border-ink/15 p-2.5 md:hidden" aria-label="Abrir menu">
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-ink/10 bg-paper px-5 py-5 md:hidden" aria-label="Navegação móvel">
            <div className="flex flex-col gap-4 text-sm font-bold">
              <Link href="/produtos" onClick={() => setMenuOpen(false)}>Presuntos</Link>
              <Link href="/#historia" onClick={() => setMenuOpen(false)}>A nossa história</Link>
              <Link href="/#fornecedores" onClick={() => setMenuOpen(false)}>Fornecedores</Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
