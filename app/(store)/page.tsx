import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Store, Truck } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, suppliers] = await Promise.all([
    prisma.product.findMany({
      where: { active: true, featured: true, stock: { gt: 0 } },
      include: { supplier: true },
      orderBy: { createdAt: "asc" },
      take: 4,
    }),
    prisma.supplier.findMany({
      where: { active: true },
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
      take: 3,
    }),
  ]);

  const heroImage = featured[0]?.imageUrl ?? "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85";
  const storyImage = featured[1]?.imageUrl ?? heroImage;

  return (
    <>
      <section className="texture overflow-hidden border-b border-ink/10">
        <div className="container-shell grid min-h-[690px] items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-20">
          <div className="relative z-10 max-w-2xl">
            <p className="eyebrow">Presuntos de produtor · Portugal e Espanha</p>
            <h1 className="display-title mt-6 text-6xl sm:text-7xl lg:text-[6.5rem]">
              O sabor do tempo.
              <span className="mt-2 block italic text-wine">À tua mesa.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-ink/60 sm:text-lg">
              Selecionamos presuntos portugueses e ibéricos diretamente de pequenos produtores. Tu escolhes; nós tratamos do pagamento; o produtor trata do envio.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/produtos" className="btn-primary px-7 py-4">
                Descobrir a seleção <ArrowRight size={18} />
              </Link>
              <Link href="#historia" className="btn-secondary px-7 py-4">Conhecer o marketplace</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-bold text-ink/55">
              <span className="flex items-center gap-2"><Check size={15} className="text-wine" /> Produtores selecionados</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-wine" /> Pagamento seguro</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-wine" /> Envio direto</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[580px] lg:mx-0">
            <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full border border-gold/40" />
            <div className="absolute -bottom-8 -right-8 h-56 w-56 rounded-full bg-gold/10" />
            <div className="relative aspect-[4/4.7] overflow-hidden rounded-[10rem_10rem_1.5rem_1.5rem] bg-[#dfd2c2] shadow-soft">
              <Image src={heroImage} alt="Seleção de presunto da Presuntaria" fill priority sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
              <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">Seleção do mês</p>
                  <p className="mt-1 font-display text-2xl">Cura lenta, sabor intenso</p>
                </div>
                <span className="rounded-full border border-white/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">DOP</span>
              </div>
            </div>
            <div className="absolute -left-5 top-16 rounded-2xl border border-ink/10 bg-paper px-5 py-4 shadow-soft sm:-left-10">
              <p className="font-display text-3xl text-wine">36</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/50">meses de cura</p>
            </div>
          </div>
        </div>
      </section>

      <section id="produtos" className="scroll-mt-28 py-20 sm:py-28">
        <div className="container-shell">
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">A seleção Presuntaria</p>
              <h2 className="display-title mt-3 text-5xl sm:text-6xl">Peças com história.</h2>
            </div>
            <Link href="/produtos" className="flex items-center gap-2 text-sm font-bold text-wine hover:gap-3">
              Ver todos os presuntos <ArrowRight size={17} />
            </Link>
          </div>
          {featured.length > 0 ? (
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-paper p-12 text-center">
              <p className="font-display text-3xl">A seleção está a ser preparada.</p>
              <p className="mt-3 text-sm text-ink/55">Executa o seed da base de dados para carregar os produtos iniciais.</p>
            </div>
          )}
        </div>
      </section>

      <section id="historia" className="scroll-mt-24 bg-wine text-white">
        <div className="container-shell grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[1.5rem]">
            <Image src={storyImage} alt="Trabalho artesanal de seleção e corte" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="lg:pl-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Mais que uma loja</p>
            <h2 className="display-title mt-5 text-5xl sm:text-6xl">Ligamos quem produz a quem aprecia.</h2>
            <p className="mt-6 text-base leading-7 text-white/65">
              A Presuntaria nasceu de uma ideia simples: encurtar a distância entre o produtor e a tua mesa. Cada fornecedor mantém a sua identidade, define os seus produtos e envia diretamente cada encomenda.
            </p>
            <p className="mt-4 text-base leading-7 text-white/65">
              Nós cuidamos da loja, do pagamento e da comissão da plataforma. No final, o valor correspondente é transferido para o fornecedor através da Stripe Connect.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 p-5"><Store className="text-gold" size={22} /><p className="mt-3 font-bold">Comércio justo</p><p className="mt-1 text-xs leading-5 text-white/50">Uma comissão transparente por venda.</p></div>
              <div className="rounded-2xl border border-white/15 p-5"><ShieldCheck className="text-gold" size={22} /><p className="mt-3 font-bold">Compra protegida</p><p className="mt-1 text-xs leading-5 text-white/50">Pagamento processado com segurança.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-shell">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Simples do início ao fim</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Tu escolhes. Nós ligamos.</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { number: "01", title: "Escolhe os teus favoritos", text: "Explora peças inteiras, paletas e fatiados preparados por mestre cortador.", icon: Store },
              { number: "02", title: "Paga à Presuntaria", text: "O pagamento é processado de forma segura. Calculamos a comissão e o valor de cada produtor.", icon: ShieldCheck },
              { number: "03", title: "O produtor envia", text: "Recebes confirmação e o fornecedor recebe a encomenda com todos os dados para expedição.", icon: Truck },
            ].map((step) => (
              <div key={step.number} className="relative rounded-[1.5rem] border border-ink/10 bg-paper p-7">
                <span className="absolute right-6 top-5 font-display text-4xl text-gold/35">{step.number}</span>
                <step.icon size={25} className="text-wine" />
                <h3 className="mt-6 font-display text-2xl">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-ink/55">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="fornecedores" className="scroll-mt-24 border-y border-ink/10 bg-[#efe7dc] py-20 sm:py-24">
        <div className="container-shell">
          <div className="max-w-2xl">
            <p className="eyebrow">Quem está do outro lado</p>
            <h2 className="display-title mt-3 text-5xl sm:text-6xl">Produtores. Não intermediários.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {suppliers.map((supplier, index) => (
              <div key={supplier.id} className="rounded-[1.5rem] border border-ink/10 bg-paper p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-wine font-display text-xl italic text-white">{supplier.name.charAt(0)}</span>
                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-gold">Parceiro {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-display text-3xl">{supplier.name}</h3>
                <p className="mt-2 text-xs font-bold text-wine">{supplier.region}</p>
                <p className="mt-4 text-sm leading-6 text-ink/55">{supplier.description}</p>
                <p className="mt-5 border-t border-ink/10 pt-4 text-xs text-ink/45">{supplier._count.products} produtos na seleção</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-shell">
          <div className="texture relative overflow-hidden rounded-[2rem] bg-ink px-7 py-14 text-center text-white sm:px-12 sm:py-20">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Há sempre uma ocasião para bem comer</p>
            <h2 className="display-title mx-auto mt-4 max-w-3xl text-5xl sm:text-6xl">Encontra o teu próximo favorito.</h2>
            <Link href="/produtos" className="mt-8 inline-flex items-center gap-2 rounded-full bg-cream px-7 py-4 text-sm font-bold text-ink transition hover:bg-white">
              Explorar a seleção <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
