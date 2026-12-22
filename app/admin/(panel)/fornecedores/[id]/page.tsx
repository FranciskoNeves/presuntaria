import { notFound } from "next/navigation";
import { SupplierForm } from "@/components/admin/supplier-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EditSupplierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supplier = await prisma.supplier.findUnique({ where: { id } });
  if (!supplier) notFound();
  return <div className="mx-auto max-w-5xl"><p className="eyebrow">Parceiros</p><h1 className="mb-8 mt-2 font-display text-4xl">Editar fornecedor</h1><SupplierForm supplier={supplier} /></div>;
}
