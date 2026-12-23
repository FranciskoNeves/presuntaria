import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, RotateCcw } from "lucide-react";
import { resendEmailsAction, retryPayoutsAction, updateFulfillmentAction } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { StatusBadge } from "@/components/status-badge";
import { orderDetailsInclude } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/stripe";
import { formatDate, formatPrice, fulfillmentStatusLabels, orderStatusLabels, payoutStatusLabels } from "@/lib/utils";

export const dynamic = "force-dynamic";

const emailStatusLabels: Record<string, string> = { PENDING: "Pendente", SENT: "Enviado", FAILED: "Falhou" };

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: orderDetailsInclude });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-7xl">
      <Link href="/admin/encomendas" className="inline-flex items-center gap-2 text-xs font-bold text-ink/70 hover:text-wine-dark"><ArrowLeft size={15} /> Todas as encomendas</Link>
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Detalhes da encomenda</p><h1 className="mt-2 font-display text-4xl">{order.orderNumber}</h1><p className="mt-2 text-xs text-ink/70">Criada em {formatDate(order.createdAt)}</p></div><div className="flex flex-wrap gap-2"><StatusBadge status={order.status} label={orderStatusLabels[order.status] ?? order.status} /><StatusBadge status={order.fulfillmentStatus} label={fulfillmentStatusLabels[order.fulfillmentStatus] ?? order.fulfillmentStatus} /></div></div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="admin-card"><p className="text-xs font-bold text-ink/70">Total do cliente</p><p className="mt-3 font-display text-3xl font-bold">{formatPrice(order.totalCents)}</p></div><div className="admin-card"><p className="text-xs font-bold text-ink/70">Comissão Presuntaria</p><p className="mt-3 font-display text-3xl font-bold text-wine-dark">{formatPrice(order.commissionCents)}</p></div><div className="admin-card"><p className="text-xs font-bold text-ink/70">Total fornecedores</p><p className="mt-3 font-display text-3xl font-bold text-sage">{formatPrice(order.supplierTotalCents)}</p></div></div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-6">
          <section className="admin-card overflow-hidden p-0"><div className="border-b border-ink/10 px-6 py-5"><h2 className="font-display text-2xl">Produtos e valores</h2></div><div className="overflow-x-auto"><table className="admin-table min-w-[650px]"><thead><tr><th>Produto</th><th>Fornecedor</th><th>Qtd.</th><th>Total</th><th>Comissão</th><th>Produtor</th></tr></thead><tbody>{order.items.map((item) => <tr key={item.id}><td className="font-bold">{item.productName}</td><td>{item.supplier.name}</td><td>{item.quantity}</td><td>{formatPrice(item.lineTotalCents)}</td><td>{formatPrice(item.commissionCents)}</td><td className="font-bold text-sage">{formatPrice(item.supplierAmountCents)}</td></tr>)}</tbody></table></div></section>

          <section className="admin-card"><div className="flex items-center justify-between"><h2 className="font-display text-2xl">Transfers aos fornecedores</h2><StatusBadge status={order.payoutStatus} label={payoutStatusLabels[order.payoutStatus] ?? order.payoutStatus} /></div><div className="mt-5 space-y-4">{order.payouts.map((payout) => <div key={payout.id} className="rounded-xl border border-ink/10 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold">{payout.supplier.name}</p><p className="mt-1 text-xs text-ink/70">{formatPrice(payout.amountCents)}</p></div><StatusBadge status={payout.status} label={payoutStatusLabels[payout.status] ?? payout.status} /></div>{payout.stripeTransferId && <p className="mt-3 break-all text-xs text-ink/70">Transfer: {payout.stripeTransferId}</p>}{payout.error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">{payout.error}</p>}</div>)}{order.payouts.length === 0 && <p className="text-sm text-ink/70">{isDemoMode() ? "Transfers simuladas em modo de demonstração." : "Os transfers são criados depois de confirmado o pagamento."}</p>}</div>{order.status === "PAID" && !isDemoMode() && <form action={retryPayoutsAction} className="mt-5 border-t border-ink/10 pt-5"><input type="hidden" name="orderId" value={order.id} /><SubmitButton pendingLabel="A processar..."><RotateCcw size={15} /> Repetir transfers pendentes</SubmitButton></form>}</section>

          <section className="admin-card"><div className="flex items-center gap-3"><Mail size={20} className="text-wine-dark" /><h2 className="font-display text-2xl">Emails aos fornecedores</h2></div><div className="mt-5 space-y-4">{order.supplierEmails.map((email) => <div key={email.id} className="rounded-xl border border-ink/10 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold">{email.supplier.name}</p><p className="mt-1 text-xs text-ink/70">{email.supplier.email}</p></div><StatusBadge status={email.status} label={emailStatusLabels[email.status] ?? email.status} /></div>{email.sentAt && <p className="mt-3 text-xs text-ink/70">Enviado em {formatDate(email.sentAt)}</p>}{email.resendId && <p className="mt-2 break-all text-xs text-ink/70">Resend: {email.resendId}</p>}{email.error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">{email.error}</p>}</div>)}</div>{order.status === "PAID" && <form action={resendEmailsAction} className="mt-5 border-t border-ink/10 pt-5"><input type="hidden" name="orderId" value={order.id} /><SubmitButton pendingLabel="A enviar..."><Mail size={15} /> Reenviar emails pendentes ou falhados</SubmitButton></form>}</section>
        </div>

        <aside className="space-y-6">
          <section className="admin-card"><h2 className="font-display text-2xl">Cliente e entrega</h2><p className="mt-5 text-sm leading-6"><strong>{order.customerName}</strong><br />{order.address}<br />{order.postalCode} {order.city}<br />{order.country}</p><p className="mt-4 text-xs leading-5 text-ink/70">{order.customerEmail}<br />{order.customerPhone}</p>{order.notes && <p className="mt-4 rounded-xl bg-cream p-4 text-xs leading-5 text-ink/70"><strong>Notas:</strong> {order.notes}</p>}</section>
          {order.status === "PAID" && <section className="admin-card"><h2 className="font-display text-2xl">Atualizar envio</h2><form action={updateFulfillmentAction} className="mt-5 space-y-4"><input type="hidden" name="orderId" value={order.id} /><label className="block"><span className="field-label">Estado da preparação</span><select name="status" className="field" defaultValue={order.fulfillmentStatus}><option value="PROCESSING">Em preparação</option><option value="SHIPPED">Enviada</option><option value="DELIVERED">Entregue</option></select></label><SubmitButton className="w-full">Guardar estado</SubmitButton></form></section>}
          <section className="admin-card"><h2 className="font-display text-2xl">Referências</h2><dl className="mt-4 space-y-3 text-xs"><div><dt className="text-ink/70">Stripe Checkout</dt><dd className="mt-1 break-all font-bold">{order.stripeSessionId ?? "Demonstração"}</dd></div><div><dt className="text-ink/70">Payment Intent</dt><dd className="mt-1 break-all font-bold">{order.stripePaymentIntentId ?? "Demonstração"}</dd></div></dl></section>
        </aside>
      </div>
    </div>
  );
}
