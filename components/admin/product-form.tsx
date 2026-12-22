"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveProductAction, type ActionState } from "@/app/admin/actions";
import { SubmitButton } from "./submit-button";

const initialState: ActionState = {};

type ProductValues = {
  id: string;
  name: string;
  slug: string;
  description: string;
  origin: string;
  weightGrams: number;
  curingMonths: number;
  priceCents: number;
  stock: number;
  imageUrl: string;
  supplierId: string;
  featured: boolean;
  active: boolean;
};

export function ProductForm({
  product,
  suppliers,
}: {
  product?: ProductValues;
  suppliers: Array<{ id: string; name: string }>;
}) {
  const [state, action] = useActionState(saveProductAction, initialState);

  return (
    <form action={action} className="admin-card max-w-5xl">
      {product && <input type="hidden" name="id" value={product.id} />}
      {state.error && <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label><span className="field-label">Nome</span><input className="field" name="name" defaultValue={product?.name} required /></label>
        <label><span className="field-label">Slug</span><input className="field" name="slug" defaultValue={product?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
        <label className="sm:col-span-2"><span className="field-label">Descrição</span><textarea className="field min-h-32" name="description" defaultValue={product?.description} required minLength={10} /></label>
        <label><span className="field-label">Origem</span><input className="field" name="origin" defaultValue={product?.origin} required /></label>
        <label><span className="field-label">Fornecedor</span><select className="field" name="supplierId" defaultValue={product?.supplierId ?? ""} required><option value="" disabled>Seleciona um fornecedor</option>{suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label>
        <label><span className="field-label">Peso (gramas)</span><input className="field" type="number" name="weightGrams" defaultValue={product?.weightGrams ?? 1000} min={1} required /></label>
        <label><span className="field-label">Cura (meses)</span><input className="field" type="number" name="curingMonths" defaultValue={product?.curingMonths ?? 12} min={0} required /></label>
        <label><span className="field-label">Preço (EUR)</span><input className="field" type="number" name="price" defaultValue={product ? product.priceCents / 100 : ""} min={0.01} step="0.01" required /></label>
        <label><span className="field-label">Stock</span><input className="field" type="number" name="stock" defaultValue={product?.stock ?? 0} min={0} required /></label>
        <label className="sm:col-span-2"><span className="field-label">Imagem</span><input className="field" type="text" name="imageUrl" defaultValue={product?.imageUrl} required placeholder="/images/presunto.jpg" /><span className="mt-1 block text-[11px] text-ink/40">Usa um ficheiro local em public/images ou um URL HTTPS de Pexels, Unsplash ou Wikimedia.</span></label>
      </div>
      <div className="mt-6 flex flex-wrap gap-6">
        <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-4 w-4 accent-wine" /> Ativo na loja</label>
        <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} className="h-4 w-4 accent-wine" /> Destaque na página inicial</label>
      </div>
      <div className="mt-7 flex gap-3 border-t border-ink/10 pt-6"><SubmitButton>Guardar produto</SubmitButton><Link href="/admin/produtos" className="btn-secondary">Cancelar</Link></div>
    </form>
  );
}
