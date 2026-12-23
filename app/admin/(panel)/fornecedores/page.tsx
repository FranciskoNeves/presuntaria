import Link from "next/link";
import { Plus } from "lucide-react";
import { SupplierStripeForm } from "@/components/admin/supplier-stripe-form";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function AdminSuppliersPage() {
  const suppliers = await prisma.supplier.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Parceiros</p><h1 className="mt-2 font-display text-4xl">Fornecedores</h1><p className="mt-2 text-sm text-ink/70">Comissões, contactos e contas Stripe Connect</p></div><Link href="/admin/fornecedores/novo" className="btn-primary"><Plus size={17} /> Novo fornecedor</Link></div>
      {isDemoMode() && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">O onboarding Stripe está desativado em demonstração. Configura STRIPE_SECRET_KEY e DEMO_MODE=false para o utilizar.</div>}
      <div className="mt-8 grid gap-5 xl:grid-cols-2">
        {suppliers.map((supplier) => <section key={supplier.id} className="admin-card"><div className="flex items-start justify-between gap-4"><div><h2 className="font-display text-2xl">{supplier.name}</h2><p className="mt-1 text-xs font-bold text-wine-dark">{supplier.region}</p></div><StatusBadge status={supplier.active ? "PAID" : "CANCELLED"} label={supplier.active ? "Ativo" : "Inativo"} /></div><p className="mt-4 text-sm leading-6 text-ink/70">{supplier.description}</p><div className="mt-5 grid gap-3 rounded-xl bg-cream p-4 text-xs sm:grid-cols-2"><p><span className="block text-ink/70">Email</span><span className="mt-1 block font-bold">{supplier.email}</span></p><p><span className="block text-ink/70">Comissão</span><span className="mt-1 block font-bold">{supplier.commissionBps / 100}% · {supplier._count.products} produtos</span></p></div><div className="mt-5 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5"><Link href={`/admin/fornecedores/${supplier.id}`} className="btn-secondary px-4 py-2 text-xs">Editar</Link><SupplierStripeForm supplierId={supplier.id} intent="connect" label={supplier.stripeAccountId ? "Abrir Stripe Connect" : "Configurar Stripe Connect"} />{supplier.stripeAccountId && <SupplierStripeForm supplierId={supplier.id} intent="refresh" label="Verificar estado" />}</div><div className="mt-4"><StatusBadge status={supplier.stripeChargesEnabled ? "PAID" : "PENDING"} label={supplier.stripeChargesEnabled ? "Stripe pronto para transfers" : "Stripe por configurar"} />{supplier.stripeAccountId && <p className="mt-2 break-all text-xs text-ink/70">{supplier.stripeAccountId}</p>}</div></section>)}
      </div>
    </div>
  );
}
