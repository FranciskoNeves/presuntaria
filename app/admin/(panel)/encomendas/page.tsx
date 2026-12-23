import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { cn, formatDate, formatPrice, fulfillmentStatusLabels, orderStatusLabels, payoutStatusLabels } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado = "" } = await searchParams;
  const status = ["PENDING", "PAID", "CANCELLED"].includes(estado) ? estado : undefined;
  const orders = await prisma.order.findMany({
    where: status ? { status } : {},
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl">
      <div><p className="eyebrow">Operações</p><h1 className="mt-2 font-display text-4xl">Encomendas</h1><p className="mt-2 text-sm text-ink/70">Pagamentos, preparação e transfers num só lugar</p></div>
      <div className="mt-7 flex flex-wrap gap-2">{[{ value: "", label: "Todas" }, { value: "PENDING", label: "Pendentes" }, { value: "PAID", label: "Pagas" }, { value: "CANCELLED", label: "Canceladas" }].map((filter) => <Link key={filter.value} href={filter.value ? `/admin/encomendas?estado=${filter.value}` : "/admin/encomendas"} className={cn("rounded-full border px-4 py-2 text-xs font-bold", estado === filter.value ? "border-wine bg-wine text-ink" : "border-ink/10 bg-paper text-ink/70 hover:border-wine")}>{filter.label}</Link>)}</div>
      <section className="admin-card mt-6 overflow-hidden p-0"><div className="overflow-x-auto"><table className="admin-table min-w-[1050px]"><thead><tr><th>Encomenda</th><th>Cliente</th><th>Total</th><th>Pagamento</th><th>Preparação</th><th>Transfers</th><th>Data</th><th></th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><span className="font-bold">{order.orderNumber}</span><p className="mt-1 text-xs text-ink/70">{order._count.items} artigos</p></td><td>{order.customerName}<p className="mt-1 text-xs text-ink/70">{order.customerEmail}</p></td><td className="font-bold">{formatPrice(order.totalCents)}</td><td><StatusBadge status={order.status} label={orderStatusLabels[order.status] ?? order.status} /></td><td><StatusBadge status={order.fulfillmentStatus} label={fulfillmentStatusLabels[order.fulfillmentStatus] ?? order.fulfillmentStatus} /></td><td><StatusBadge status={order.payoutStatus} label={payoutStatusLabels[order.payoutStatus] ?? order.payoutStatus} /></td><td className="text-xs text-ink/70">{formatDate(order.createdAt)}</td><td><Link href={`/admin/encomendas/${order.id}`} className="text-xs font-bold text-wine-dark hover:underline">Detalhes</Link></td></tr>)}</tbody></table></div>{orders.length === 0 && <p className="px-6 py-12 text-center text-sm text-ink/70">Não existem encomendas neste estado.</p>}</section>
    </div>
  );
}
