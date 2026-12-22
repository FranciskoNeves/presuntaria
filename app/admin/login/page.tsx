import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Entrar na gestão" };

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-2">
      <section className="texture hidden flex-col justify-between bg-wine p-12 text-white lg:flex">
        <Link href="/" className="font-display text-3xl font-bold">Presuntaria</Link>
        <div><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Gestão do marketplace</p><h1 className="display-title mt-5 max-w-lg text-6xl">Tudo sob controlo, do produtor à entrega.</h1><p className="mt-6 max-w-md text-sm leading-7 text-white/55">Produtos, fornecedores, pagamentos, transfers e notificações num só lugar.</p></div>
        <p className="text-xs text-white/35">Acesso reservado à equipa Presuntaria.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md rounded-[1.5rem] border border-ink/10 bg-paper p-7 shadow-soft sm:p-9">
          <Link href="/" className="font-display text-2xl font-bold lg:hidden">Presuntaria</Link>
          <p className="eyebrow mt-8 lg:mt-0">Área reservada</p>
          <h2 className="mt-3 font-display text-4xl">Bem-vindo de volta.</h2>
          <p className="mt-3 text-sm text-ink/50">Introduz as credenciais de administrador.</p>
          <LoginForm />
          <Link href="/" className="mt-6 block text-center text-xs font-bold text-ink/45 hover:text-wine">← Voltar à loja</Link>
        </div>
      </section>
    </main>
  );
}
