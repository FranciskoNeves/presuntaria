"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Package, ShoppingBag, Users } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Resumo", icon: LayoutDashboard, exact: true },
  { href: "/admin/produtos", label: "Produtos", icon: Package },
  { href: "/admin/fornecedores", label: "Fornecedores", icon: Users },
  { href: "/admin/encomendas", label: "Encomendas", icon: ShoppingBag },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-3 px-6 py-7 text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream font-display text-xl italic text-wine-dark">P</span>
        <span><span className="block font-display text-2xl font-bold">Presuntaria</span><span className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Área de gestão</span></span>
      </Link>
      <nav className="mt-4 flex-1 space-y-1 px-3" aria-label="Navegação da gestão">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return <Link key={link.href} href={link.href} className={cn("flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition", active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white")}><link.icon size={18} />{link.label}</Link>;
        })}
      </nav>
      <div className="p-4">
        <Link href="/" className="mb-2 block rounded-xl px-4 py-3 text-xs font-bold text-white/70 hover:text-white">Ver loja online →</Link>
        <form action={logoutAction}><button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-white/70 hover:bg-white/5 hover:text-white"><LogOut size={17} />Terminar sessão</button></form>
      </div>
    </div>
  );
}
