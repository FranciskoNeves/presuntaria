import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-cream">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="font-display text-3xl font-bold">Presuntaria</Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-cream/55">Presuntos excecionais, escolhidos diretamente de quem os produz. O marketplace trata do pagamento; o fornecedor trata do envio.</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Explorar</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-cream/70">
            <Link href="/produtos" className="hover:text-white">Todos os presuntos</Link>
            <Link href="/#historia" className="hover:text-white">A nossa história</Link>
            <Link href="/#fornecedores" className="hover:text-white">Os fornecedores</Link>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Marketplace</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-cream/70">
            <Link href="/admin/login" className="hover:text-white">Área de gestão</Link>
            <Link href="/creditos-imagens" className="hover:text-white">Créditos de imagem</Link>
            <span>Pagamentos processados por Stripe</span>
            <span>Apoio ao cliente por email</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Presuntaria</span>
          <span>Feito para quem aprecia o sabor do tempo.</span>
        </div>
      </div>
    </footer>
  );
}
