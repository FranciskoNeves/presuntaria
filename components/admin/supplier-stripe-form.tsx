"use client";

import { useActionState } from "react";
import { stripeSupplierAction, type ActionState } from "@/app/admin/actions";
import { SubmitButton } from "./submit-button";

const initialState: ActionState = {};

export function SupplierStripeForm({
  supplierId,
  intent,
  label,
}: {
  supplierId: string;
  intent: "connect" | "refresh";
  label: string;
}) {
  const [state, action] = useActionState(stripeSupplierAction, initialState);

  return (
    <div>
      <form action={action}>
        <input type="hidden" name="supplierId" value={supplierId} />
        <input type="hidden" name="intent" value={intent} />
        <SubmitButton className="px-4 py-2 text-xs" pendingLabel="A processar...">{label}</SubmitButton>
      </form>
      {state.error && <p role="alert" className="mt-2 max-w-xs text-xs leading-5 text-red-600">{state.error}</p>}
      {state.success && <p className="mt-2 max-w-xs text-xs leading-5 text-emerald-700">{state.success}</p>}
    </div>
  );
}
