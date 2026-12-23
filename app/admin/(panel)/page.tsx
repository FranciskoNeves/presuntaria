import Link from "next/link";
import { AlertTriangle, ArrowRight, Euro, Package, ShoppingBag, Users } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/stripe";
import { formatDate, formatPrice, orderStatusLabels } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [recentOrders, revenue, paidOrders, pendingOrders, productCount, supplierCount, lowStock, payoutFailures] = await Promise.all([
    prisma.order.findMany({
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.order.aggregate({ where: { status: "PAID" }, _sum: { totalCents: true } }),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { active: true } }),
    prisma.supplier.count({ where: { active: true } }),
    prisma.product.findMany({ where: { active: true, stock: { lte: 5 } }, include: { supplier: true }, orderBy: { stock: "asc" }, take: 5 }),
    prisma.order.count({ where: { payoutStatus: "FAILED" } }),
  ]);

  const metrics = [
    { label: "Vendas confirmadas", value: formatPrice(revenue._sum.totalCents ?? 0), icon: Euro, detail: `${paidOrders} encomendas pagas` },
    { label: "Pagamentos pendentes", value: String(pendingOrders), icon: ShoppingBag, detail: "A aguardar Stripe" },
    { label: "Produtos ativos", value: String(productCount), icon: Package, detail: `${supplierCount} fornecedores ativos` },
    { label: "Transfers falhados", value: String(payoutFailures), icon: AlertTriangle, detail: payoutFailures > 0 ? "Requerem atenção" : "Tudo regular" },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">Visão geral</p><h1 className="mt-2 font-display text-4xl">O marketplace em números.</h1></div>
        <Link href="/admin/produtos/novo" className="btn-primary">Novo produto <ArrowRight size={16} /></Link>
      </div>

      {isDemoMode() && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800"><strong>Modo demonstração ativo.</strong> Pagamentos, transfers e emails são simulados. Desativa DEMO_MODE e configura as integrações antes de abrir a loja ao público.</div>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => <div key={metric.label} className="admin-card"><div className="flex items-center justify-between"><p className="text-xs font-bold text-ink/70">{metric.label}</p><metric.icon size={19} className="text-wine-dark" /></div><p className="mt-4 font-display text-3xl font-bold">{metric.value}</p><p className="mt-2 text-xs text-ink/70">{metric.detail}</p></div>)}
      </div>

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[1.5fr_0.8fr]">
        <section className="admin-card overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5"><h2 className="font-display text-2xl">Encomendas recentes</h2><Link href="/admin/encomendas" className="text-xs font-bold text-wine-dark hover:underline">Ver todas</Link></div>
          <div className="overflow-x-auto">
            <table className="admin-table min-w-[650px]">
              <thead><tr><th>Encomenda</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Data</th></tr></thead>
              <tbody>{recentOrders.map((order) => <tr key={order.id}><td><Link href={`/admin/encomendas/${order.id}`} className="font-bold text-wine-dark hover:underline">{order.orderNumber}</Link><p className="mt-1 text-xs text-ink/70">{order._count.items} artigos</p></td><td>{order.customerName}<p className="mt-1 text-xs text-ink/70">{order.customerEmail}</p></td><td className="font-bold">{formatPrice(order.totalCents)}</td><td><StatusBadge status={order.status} label={orderStatusLabels[order.status] ?? order.status} /></td><td className="text-xs text-ink/70">{formatDate(order.createdAt)}</td></tr>)}</tbody>
            </table>
            {recentOrders.length === 0 && <p className="px-6 py-10 text-center text-sm text-ink/70">Ainda não existem encomendas.</p>}
          </div>
        </section>

        <section className="admin-card">
          <div className="flex items-center gap-3"><Users size={20} className="text-wine-dark" /><h2 className="font-display text-2xl">Stock baixo</h2></div>
          <div className="mt-5 space-y-4">{lowStock.map((product) => <div key={product.id} className="flex items-center justify-between gap-4 border-b border-ink/5 pb-4 last:border-0"><div><Link href={`/admin/produtos/${product.id}`} className="text-sm font-bold hover:text-wine-dark">{product.name}</Link><p className="mt-1 text-xs text-ink/70">{product.supplier.name}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${product.stock === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{product.stock} un.</span></div>)}</div>
          {lowStock.length === 0 && <p className="mt-5 text-sm text-ink/70">Não há produtos com stock baixo.</p>}
        </section>
      </div>
    </div>
  );
}
