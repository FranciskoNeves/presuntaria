import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, CheckCircle2, Clock3, PackageCheck, Truck } from "lucide-react";
import { ClearCart } from "@/components/clear-cart";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice, fulfillmentStatusLabels, getOrderTotalLabel, orderStatusLabels } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acompanhar encomenda",
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ numero: string }>;
  searchParams: Promise<{ sucesso?: string; demo?: string }>;
}) {
  const [{ numero }, { sucesso, demo }] = await Promise.all([params, searchParams]);
  const order = await prisma.order.findUnique({
    where: { orderNumber: numero },
    include: { items: { include: { product: true, supplier: true } } },
  });
  if (!order) notFound();

  const paid = order.status === "PAID";
  const shipped = order.fulfillmentStatus === "SHIPPED" || order.fulfillmentStatus === "DELIVERED";
  const delivered = order.fulfillmentStatus === "DELIVERED";

  return (
    <div className="container-shell max-w-5xl py-12 sm:py-16">
      {sucesso === "1" && <ClearCart />}
      {sucesso === "1" && (
        <div className="mb-8 flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
          <CheckCircle2 className="mt-0.5 shrink-0" size={25} />
          <div><h1 className="font-display text-2xl font-bold">Obrigado, {order.customerName.split(" ")[0]}!</h1><p className="mt-1 text-sm leading-6">{paid ? "A encomenda está confirmada. Os fornecedores são notificados para preparar o envio." : "Recebemos o pedido. A confirmação aparecerá aqui assim que o pagamento for processado."}</p></div>
        </div>
      )}
      {demo === "1" && <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">Encomenda criada em modo de demonstração. Não existiu pagamento, transfer ou envio de email real.</div>}

      <div className="flex flex-col gap-5 border-b border-ink/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">Encomenda</p><h2 className="mt-2 font-display text-4xl sm:text-5xl">{order.orderNumber}</h2><p className="mt-2 text-xs text-ink/70">Criada em {formatDate(order.createdAt)}</p></div>
        <div className="flex flex-wrap gap-2"><StatusBadge status={order.status} label={orderStatusLabels[order.status] ?? order.status} /><StatusBadge status={order.fulfillmentStatus} label={fulfillmentStatusLabels[order.fulfillmentStatus] ?? order.fulfillmentStatus} /></div>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        <div className={`rounded-2xl border p-5 ${paid ? "border-emerald-200 bg-emerald-50" : "border-ink/10 bg-paper"}`}><Clock3 size={21} className={paid ? "text-emerald-700" : "text-amber-600"} /><p className="mt-4 text-sm font-bold">1. Pagamento</p><p className="mt-1 text-xs leading-5 text-ink/70">{paid ? "Confirmado" : "A aguardar confirmação"}</p></div>
        <div className={`rounded-2xl border p-5 ${paid ? "border-emerald-200 bg-emerald-50" : "border-ink/10 bg-paper"}`}><PackageCheck size={21} className={paid ? "text-emerald-700" : "text-ink/70"} /><p className="mt-4 text-sm font-bold">2. Preparação</p><p className="mt-1 text-xs leading-5 text-ink/70">{paid ? "Em preparação pelo produtor" : "Começa após o pagamento"}</p></div>
        <div className={`rounded-2xl border p-5 ${shipped ? "border-emerald-200 bg-emerald-50" : "border-ink/10 bg-paper"}`}><Truck size={21} className={shipped ? "text-emerald-700" : "text-ink/70"} /><p className="mt-4 text-sm font-bold">3. Envio</p><p className="mt-1 text-xs leading-5 text-ink/70">{delivered ? "Entregue" : shipped ? "A caminho" : "Tratado pelo fornecedor"}</p></div>
      </div>

      <div className="mt-10 grid items-start gap-8 md:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[1.5rem] border border-ink/10 bg-paper p-6 sm:p-7">
          <h3 className="font-display text-2xl">Produtos</h3>
          <ul className="mt-5 space-y-5">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 border-b border-ink/10 pb-5 last:border-0 last:pb-0">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-cream"><Image src={item.product.imageUrl} alt={item.productName} fill sizes="64px" className="object-cover" /></div>
                <div className="min-w-0 flex-1"><p className="text-sm font-bold">{item.productName}</p><p className="mt-1 text-xs text-ink/70">{item.supplier.name} · Qtd. {item.quantity}</p></div>
                <span className="text-sm font-bold">{formatPrice(item.lineTotalCents)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-sm"><div className="flex justify-between text-ink/70"><span>Envio</span><span>Incluído</span></div><div className="flex justify-between text-lg font-bold"><span>{getOrderTotalLabel(order.status)}</span><span>{formatPrice(order.totalCents)}</span></div></div>
        </section>

        <aside className="rounded-[1.5rem] border border-ink/10 bg-wine/5 p-6 sm:p-7">
          <h3 className="font-display text-2xl">Entrega</h3>
          <p className="mt-5 text-sm leading-6 text-ink/70"><strong className="text-ink">{order.postalCode} {order.city}</strong><br />{order.country}</p>
          <p className="mt-4 text-xs leading-5 text-ink/70">A morada completa, os contactos e as notas foram partilhados apenas com os fornecedores desta encomenda.</p>
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-paper p-4 text-xs leading-5 text-ink/70"><Check size={16} className="mt-0.5 shrink-0 text-wine-dark" /> Cada fornecedor recebe apenas a informação necessária para preparar e enviar os respetivos produtos.</div>
        </aside>
      </div>

      <div className="mt-10 text-center"><Link href="/produtos" className="btn-secondary">Continuar a explorar</Link></div>
    </div>
  );
}
