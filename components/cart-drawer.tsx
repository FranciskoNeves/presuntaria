"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./cart-provider";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const { items, totalCents, isOpen, setIsOpen, removeItem, updateQuantity } = useCart();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Carrinho">
      <button className="absolute inset-0 cursor-default" onClick={() => setIsOpen(false)} aria-label="Fechar carrinho" />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div>
            <p className="eyebrow">A tua seleção</p>
            <h2 className="mt-1 font-display text-2xl">Carrinho</h2>
          </div>
          <button onClick={() => setIsOpen(false)} className="rounded-full border border-ink/10 p-2 hover:bg-cream" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="rounded-full bg-cream p-5 text-wine-dark"><ShoppingBag size={28} /></span>
              <h3 className="mt-5 font-display text-2xl">O carrinho está vazio</h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-ink/70">Descobre as nossas peças selecionadas e leva o sabor dos produtores até casa.</p>
              <Link href="/produtos" onClick={() => setIsOpen(false)} className="btn-primary mt-6">Ver presuntos</Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 border-b border-ink/10 pb-5">
                  <Link href={`/produto/${item.slug}`} onClick={() => setIsOpen(false)} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                    <Image src={item.imageUrl} alt={item.name} fill sizes="80px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/produto/${item.slug}`} onClick={() => setIsOpen(false)} className="text-sm font-bold leading-5 hover:text-wine-dark">{item.name}</Link>
                        <p className="mt-1 text-xs text-ink/70">{item.supplierName}</p>
                      </div>
                      <button onClick={() => removeItem(item.productId)} className="p-1 text-ink/70 hover:text-wine-dark" aria-label={`Remover ${item.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-ink/10">
                        <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-2" aria-label="Diminuir quantidade"><Minus size={13} /></button>
                        <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-2" aria-label="Aumentar quantidade"><Plus size={13} /></button>
                      </div>
                      <span className="text-sm font-bold">{formatPrice(item.priceCents * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-ink/10 bg-cream/60 px-6 py-5">
            <div className="mb-1 flex items-center justify-between text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(totalCents)}</span>
            </div>
            <p className="mb-5 text-xs text-ink/70">Envio incluído nesta seleção.</p>
            <Link href="/checkout" onClick={() => setIsOpen(false)} className="btn-primary w-full">
              Finalizar compra <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
