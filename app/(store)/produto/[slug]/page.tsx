import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, MapPin, ShieldCheck, Truck } from "lucide-react";
import { ProductCard, formatWeight } from "@/components/product-card";
import { ProductPurchase } from "@/components/product-purchase";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, active: true },
    include: { supplier: true },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Produto não encontrado" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { active: true, id: { not: product.id }, supplierId: product.supplierId },
    include: { supplier: true },
    take: 3,
  });

  return (
    <div className="container-shell py-10 sm:py-16">
      <Link href="/produtos" className="inline-flex items-center gap-2 text-xs font-bold text-ink/70 hover:text-wine-dark"><ArrowLeft size={15} /> Voltar ao catálogo</Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] bg-wine/10">
          <Image src={product.imageUrl} alt={product.name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          <span className="absolute left-5 top-5 rounded-full bg-paper/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] backdrop-blur">{product.curingMonths} meses de cura</span>
        </div>

        <div className="flex flex-col justify-center py-4">
          <Link href={`/#fornecedores`} className="eyebrow hover:underline">{product.supplier.name}</Link>
          <h1 className="display-title mt-4 text-5xl sm:text-6xl">{product.name}</h1>
          <p className="mt-4 flex items-center gap-2 text-sm text-ink/70"><MapPin size={15} /> {product.origin} · {formatWeight(product.weightGrams)}</p>
          <p className="mt-7 text-base leading-7 text-ink/70">{product.description}</p>
          <div className="mt-7 grid grid-cols-3 gap-3 border-y border-ink/10 py-5 text-center">
            <div><p className="font-display text-2xl text-wine-dark">{product.curingMonths}</p><p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink/70">meses de cura</p></div>
            <div><p className="font-display text-2xl text-wine-dark">{formatWeight(product.weightGrams)}</p><p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink/70">peso aproximado</p></div>
            <div><p className="font-display text-2xl text-wine-dark">{product.stock > 0 ? "Disponível" : "Esgotado"}</p><p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink/70">pronta a enviar</p></div>
          </div>
          <div className="mt-7 flex items-end justify-between gap-4">
            <div><p className="text-xs text-ink/70">Preço por peça</p><p className="mt-1 text-3xl font-bold">{formatPrice(product.priceCents)}</p></div>
            <p className="text-right text-xs leading-5 text-ink/70">Envio tratado<br />pelo produtor</p>
          </div>
          <div className="mt-6">
            <ProductPurchase
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                priceCents: product.priceCents,
                imageUrl: product.imageUrl,
                supplierName: product.supplier.name,
                weightGrams: product.weightGrams,
              }}
              stock={product.stock}
            />
          </div>
          <div className="mt-7 space-y-3 text-xs text-ink/70">
            <p className="flex items-center gap-3"><ShieldCheck size={17} className="text-wine-dark" /> Pagamento seguro processado pela Presuntaria</p>
            <p className="flex items-center gap-3"><Truck size={17} className="text-wine-dark" /> O fornecedor recebe a encomenda e trata do envio</p>
            <p className="flex items-center gap-3"><Check size={17} className="text-wine-dark" /> Produto selecionado diretamente ao produtor</p>
          </div>
        </div>
      </div>

      <section className="mt-16 rounded-[2rem] border border-ink/10 bg-paper p-7 sm:p-10">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
          <div><p className="eyebrow">Sobre o produtor</p><h2 className="mt-3 font-display text-4xl">{product.supplier.name}</h2><p className="mt-2 text-sm font-bold text-wine-dark">{product.supplier.region}</p></div>
          <div><p className="text-sm leading-7 text-ink/70">{product.supplier.description}</p><p className="mt-4 text-xs leading-5 text-ink/70">Ao comprares este produto, a Presuntaria recebe uma comissão sobre a venda e transfere o valor restante ao fornecedor depois de confirmado o pagamento.</p></div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-20">
          <p className="eyebrow">Do mesmo produtor</p>
          <h2 className="display-title mt-3 text-4xl sm:text-5xl">Também podes gostar.</h2>
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </section>
      )}
    </div>
  );
}
