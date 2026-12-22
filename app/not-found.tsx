import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-shell flex min-h-screen flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Erro 404</p>
      <h1 className="display-title mt-4 text-6xl">Esta página não está na seleção.</h1>
      <p className="mt-5 max-w-md text-sm leading-6 text-ink/55">O endereço pode ter mudado ou o produto já não estar disponível.</p>
      <Link href="/" className="btn-primary mt-7">Voltar à página inicial</Link>
    </main>
  );
}
