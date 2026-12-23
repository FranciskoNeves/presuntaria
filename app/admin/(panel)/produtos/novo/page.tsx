import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const suppliers = await prisma.supplier.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  return <div className="mx-auto max-w-6xl"><p className="eyebrow">Catálogo</p><h1 className="mb-8 mt-2 font-display text-4xl">Novo produto</h1>{suppliers.length > 0 ? <ProductForm suppliers={suppliers} /> : <div className="admin-card text-sm text-ink/70">Cria primeiro um fornecedor ativo.</div>}</div>;
}
