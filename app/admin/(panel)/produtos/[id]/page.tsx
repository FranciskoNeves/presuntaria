import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, suppliers] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.supplier.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return <div className="mx-auto max-w-6xl"><p className="eyebrow">Catálogo</p><h1 className="mb-8 mt-2 font-display text-4xl">Editar produto</h1><ProductForm product={product} suppliers={suppliers} /></div>;
}
