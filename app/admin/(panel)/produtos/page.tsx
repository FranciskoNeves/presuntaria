import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ include: { supplier: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Catálogo</p><h1 className="mt-2 font-display text-4xl">Produtos</h1><p className="mt-2 text-sm text-ink/70">{products.length} produtos registados</p></div><Link href="/admin/produtos/novo" className="btn-primary"><Plus size={17} /> Novo produto</Link></div>
      <section className="admin-card mt-8 overflow-hidden p-0">
        <div className="overflow-x-auto"><table className="admin-table min-w-[850px]"><thead><tr><th>Produto</th><th>Fornecedor</th><th>Preço</th><th>Stock</th><th>Estado</th><th></th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><div className="flex items-center gap-3"><div className="relative h-12 w-12 overflow-hidden rounded-lg bg-cream"><Image src={product.imageUrl} alt="" fill sizes="48px" className="object-cover" /></div><div><p className="font-bold">{product.name}</p><p className="mt-1 text-xs text-ink/70">{product.slug}</p></div></div></td><td>{product.supplier.name}<p className="mt-1 text-xs text-ink/70">Comissão {product.supplier.commissionBps / 100}%</p></td><td className="font-bold">{formatPrice(product.priceCents)}</td><td><span className={product.stock <= 5 ? "font-bold text-amber-700" : ""}>{product.stock}</span></td><td><StatusBadge status={product.active ? "PAID" : "CANCELLED"} label={product.active ? "Ativo" : "Inativo"} />{product.featured && <span className="ml-2 text-xs font-bold uppercase text-wine-dark">Destaque</span>}</td><td><Link href={`/admin/produtos/${product.id}`} className="text-xs font-bold text-wine-dark hover:underline">Editar</Link></td></tr>)}</tbody></table></div>
        {products.length === 0 && <p className="px-6 py-12 text-center text-sm text-ink/70">Ainda não existem produtos. Cria o primeiro ou executa o seed.</p>}
      </section>
    </div>
  );
}
