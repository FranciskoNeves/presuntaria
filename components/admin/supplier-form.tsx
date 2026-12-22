"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveSupplierAction, type ActionState } from "@/app/admin/actions";
import { SubmitButton } from "./submit-button";

const initialState: ActionState = {};

type SupplierValues = {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string | null;
  description: string;
  region: string;
  country: string;
  commissionBps: number;
  active: boolean;
};

export function SupplierForm({ supplier }: { supplier?: SupplierValues }) {
  const [state, action] = useActionState(saveSupplierAction, initialState);

  return (
    <form action={action} className="admin-card max-w-4xl">
      {supplier && <input type="hidden" name="id" value={supplier.id} />}
      {state.error && <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label><span className="field-label">Nome</span><input className="field" name="name" defaultValue={supplier?.name} required /></label>
        <label><span className="field-label">Slug</span><input className="field" name="slug" defaultValue={supplier?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
        <label><span className="field-label">Email para encomendas</span><input className="field" type="email" name="email" defaultValue={supplier?.email} required /></label>
        <label><span className="field-label">Telefone</span><input className="field" name="phone" defaultValue={supplier?.phone ?? ""} /></label>
        <label><span className="field-label">Região</span><input className="field" name="region" defaultValue={supplier?.region} required /></label>
        <label><span className="field-label">País da conta Stripe</span><select className="field" name="country" defaultValue={supplier?.country ?? "PT"}><option value="PT">Portugal</option><option value="ES">Espanha</option></select></label>
        <label><span className="field-label">Comissão (pontos base)</span><input className="field" type="number" name="commissionBps" defaultValue={supplier?.commissionBps ?? 1500} min={0} max={10000} required /><span className="mt-1 block text-[11px] text-ink/40">1500 pontos base equivale a 15%.</span></label>
        <label className="sm:col-span-2"><span className="field-label">Descrição</span><textarea className="field min-h-32" name="description" defaultValue={supplier?.description} required minLength={10} /></label>
      </div>
      <label className="mt-6 flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="active" defaultChecked={supplier?.active ?? true} className="h-4 w-4 accent-wine" /> Fornecedor ativo e visível na loja</label>
      <div className="mt-7 flex gap-3 border-t border-ink/10 pt-6"><SubmitButton>Guardar fornecedor</SubmitButton><Link href="/admin/fornecedores" className="btn-secondary">Cancelar</Link></div>
    </form>
  );
}
