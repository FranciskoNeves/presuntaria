"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, LockKeyhole, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";
import { formatPrice } from "@/lib/utils";

export function CheckoutForm({ demoMode, cancelled }: { demoMode: boolean; cancelled: boolean }) {
  const { items, totalCents } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.get("customerName"),
          customerEmail: form.get("customerEmail"),
          customerPhone: form.get("customerPhone"),
          address: form.get("address"),
          postalCode: form.get("postalCode"),
          city: form.get("city"),
          country: form.get("country"),
          notes: form.get("notes"),
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        }),
      });
      const data = await response.json() as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "Não foi possível concluir a compra.");
        setSubmitting(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Falha de ligação. Verifica a internet e tenta novamente.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] border border-ink/10 bg-paper px-6 py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream text-wine"><ShoppingBag size={28} /></span>
        <h1 className="mt-6 font-display text-4xl">O carrinho está vazio.</h1>
        <p className="mt-3 text-sm leading-6 text-ink/55">Adiciona um ou mais produtos antes de passares ao checkout.</p>
        <Link href="/produtos" className="btn-primary mt-7">Explorar presuntos <ArrowRight size={17} /></Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={handleSubmit} className="rounded-[1.5rem] border border-ink/10 bg-paper p-6 sm:p-8">
        <div className="mb-7">
          <p className="eyebrow">Checkout seguro</p>
          <h2 className="mt-2 font-display text-3xl">Os teus dados</h2>
        </div>

        {demoMode && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
            <strong>Modo demonstração:</strong> a encomenda será marcada como paga, mas não haverá cobrança, transfer ou email real.
          </div>
        )}
        {cancelled && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">
            O pagamento foi cancelado. O carrinho foi mantido para poderes tentar novamente.
          </div>
        )}
        {error && <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="field-label">Nome completo</span><input className="field" name="customerName" autoComplete="name" required minLength={3} placeholder="Nome e apelido" /></label>
          <label><span className="field-label">Email</span><input className="field" type="email" name="customerEmail" autoComplete="email" required placeholder="nome@email.pt" /></label>
          <label><span className="field-label">Telefone</span><input className="field" type="tel" name="customerPhone" autoComplete="tel" required minLength={9} placeholder="+351 900 000 000" /></label>
          <label className="sm:col-span-2"><span className="field-label">Morada</span><input className="field" name="address" autoComplete="street-address" required minLength={5} placeholder="Rua, número, andar" /></label>
          <label><span className="field-label">Código postal</span><input className="field" name="postalCode" autoComplete="postal-code" required placeholder="0000-000" /></label>
          <label><span className="field-label">Localidade</span><input className="field" name="city" autoComplete="address-level2" required placeholder="Lisboa" /></label>
          <label className="sm:col-span-2"><span className="field-label">País</span><select className="field" name="country" autoComplete="country-name" defaultValue="Portugal"><option>Portugal</option><option>Espanha</option></select></label>
          <label className="sm:col-span-2"><span className="field-label">Notas para o fornecedor (opcional)</span><textarea className="field min-h-24 resize-y" name="notes" maxLength={500} placeholder="Instruções de entrega ou detalhes sobre o corte" /></label>
        </div>

        <label className="mt-6 flex cursor-pointer items-start gap-3 text-xs leading-5 text-ink/55">
          <input type="checkbox" required className="mt-1 h-4 w-4 accent-wine" />
          <span>Autorizo a partilha dos meus dados de contacto e entrega com os fornecedores desta encomenda, exclusivamente para preparação e envio.</span>
        </label>

        <button type="submit" disabled={submitting} className="btn-primary mt-7 w-full py-4">
          <LockKeyhole size={17} />
          {submitting ? "A processar..." : demoMode ? "Simular pagamento e encomenda" : `Pagar ${formatPrice(totalCents)} com Stripe`}
        </button>
        <p className="mt-3 text-center text-[11px] leading-5 text-ink/40">Os dados de pagamento são introduzidos na página segura da Stripe e não passam por este servidor.</p>
      </form>

      <aside className="rounded-[1.5rem] border border-ink/10 bg-[#efe7dc] p-6 sm:p-8 lg:sticky lg:top-28">
        <p className="eyebrow">A tua encomenda</p>
        <h2 className="mt-2 font-display text-3xl">Resumo</h2>
        <ul className="mt-6 space-y-5">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-4 border-b border-ink/10 pb-5">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-white">
                <Image src={item.imageUrl} alt={item.name} fill sizes="64px" className="object-cover" />
                <span className="absolute bottom-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">{item.quantity}</span>
              </div>
              <div className="min-w-0 flex-1"><p className="text-sm font-bold leading-5">{item.name}</p><p className="mt-1 text-xs text-ink/45">{item.supplierName}</p></div>
              <span className="text-sm font-bold">{formatPrice(item.priceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between text-ink/55"><span>Subtotal</span><span>{formatPrice(totalCents)}</span></div>
          <div className="flex justify-between text-ink/55"><span>Envio</span><span className="font-bold text-sage">Incluído</span></div>
          <div className="flex justify-between border-t border-ink/15 pt-4 text-xl font-bold"><span>Total</span><span>{formatPrice(totalCents)}</span></div>
        </div>
        <p className="mt-5 text-xs leading-5 text-ink/45">Se a encomenda incluir vários fornecedores, cada um receberá apenas os produtos e o valor que lhe corresponde.</p>
      </aside>
    </div>
  );
}
