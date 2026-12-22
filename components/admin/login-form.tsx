"use client";

import { useActionState } from "react";
import { loginAction, type ActionState } from "@/app/admin/actions";
import { SubmitButton } from "./submit-button";

const initialState: ActionState = {};

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="mt-8 space-y-5">
      {state.error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>}
      <label className="block"><span className="field-label">Email</span><input className="field" type="email" name="email" autoComplete="username" required placeholder="admin@example.com" /></label>
      <label className="block"><span className="field-label">Password</span><input className="field" type="password" name="password" autoComplete="current-password" required placeholder="••••••••" /></label>
      <SubmitButton className="w-full py-3.5" pendingLabel="A entrar...">Entrar na gestão</SubmitButton>
    </form>
  );
}
