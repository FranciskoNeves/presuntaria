import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#f4f1ec] lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-ink lg:sticky lg:top-0 lg:h-screen"><AdminNav /></aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-ink/10 bg-paper px-5 py-4 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/45">Marketplace Presuntaria</p>
          <p className="text-xs text-ink/50">{session.email}</p>
        </header>
        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
