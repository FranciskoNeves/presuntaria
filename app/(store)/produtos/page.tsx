import type { Metadata } from "next";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Presuntos",
  description: "Explora presuntos portugueses e ibéricos, peças inteiras, paletas e fatiados.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; fornecedor?: string }>;
}) {
  const { q = "", fornecedor = "" } = await searchParams;
  const [products, suppliers] = await Promise.all([
    prisma.product.findMany({
      where: {
        active: true,
        ...(q ? { OR: [{ name: { contains: q } }, { description: { contains: q } }, { origin: { contains: q } }] } : {}),
        ...(fornecedor ? { supplier: { slug: fornecedor } } : {}),
      },
      include: { supplier: true },
      orderBy: [{ featured: "desc" }, { name: "asc" }],
    }),
    prisma.supplier.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Catálogo</p>
        <h1 className="display-title mt-4 text-6xl sm:text-7xl">Encontra o teu presunto.</h1>
        <p className="mt-5 text-base leading-7 text-ink/55">Peças inteiras para cortar em casa, paletas para momentos mais pequenos e fatiados prontos a servir.</p>
      </div>

      <form className="mt-10 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-paper p-4 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Pesquisar produtos</span>
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
          <input name="q" defaultValue={q} placeholder="Pesquisar por nome, origem..." className="field pl-11" />
        </label>
        <label>
          <span className="sr-only">Filtrar por fornecedor</span>
          <select name="fornecedor" defaultValue={fornecedor} className="field sm:w-64">
            <option value="">Todos os fornecedores</option>
            {suppliers.map((supplier) => <option key={supplier.id} value={supplier.slug}>{supplier.name}</option>)}
          </select>
        </label>
        <button className="btn-primary" type="submit">Filtrar</button>
      </form>

      <div className="mb-8 mt-10 flex items-center justify-between border-b border-ink/10 pb-4">
        <p className="text-sm font-bold">{products.length} {products.length === 1 ? "produto" : "produtos"}</p>
        {(q || fornecedor) && <a href="/produtos" className="text-xs font-bold text-wine hover:underline">Limpar filtros</a>}
      </div>

      {products.length > 0 ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-ink/20 bg-paper px-6 py-20 text-center">
          <h2 className="font-display text-3xl">Não encontrámos essa seleção.</h2>
          <p className="mt-3 text-sm text-ink/50">Experimenta outra pesquisa ou vê todos os produtos.</p>
          <a href="/produtos" className="btn-secondary mt-6">Ver todo o catálogo</a>
        </div>
      )}
    </div>
  );
}
