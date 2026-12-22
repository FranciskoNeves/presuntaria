import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AddToCartButton } from "./add-to-cart-button";
import { formatPrice } from "@/lib/utils";

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  origin: string;
  weightGrams: number;
  curingMonths: number;
  priceCents: number;
  stock: number;
  imageUrl: string;
  supplier: {
    name: string;
    slug: string;
    region: string;
  };
};

export function formatWeight(grams: number) {
  return grams >= 1000
    ? `${(grams / 1000).toLocaleString("pt-PT", { maximumFractionDigits: 2 })} kg`
    : `${grams} g`;
}

export function ProductCard({ product }: { product: StoreProduct }) {
  return (
    <article className="group flex h-full flex-col">
      <Link href={`/produto/${product.slug}`} className="relative block aspect-[4/4.4] overflow-hidden rounded-[1.5rem] bg-[#e9e0d4]">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink backdrop-blur">
          {product.curingMonths} meses de cura
        </span>
        <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink opacity-0 shadow-lg transition group-hover:opacity-100">
          <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-1 pb-2 pt-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-wine">{product.supplier.name}</p>
        <Link href={`/produto/${product.slug}`} className="mt-2 font-display text-2xl leading-tight tracking-[-0.02em] hover:text-wine">
          {product.name}
        </Link>
        <p className="mt-2 text-xs text-ink/50">{formatWeight(product.weightGrams)} · {product.origin}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-lg font-bold">{formatPrice(product.priceCents)}</span>
          <AddToCartButton
            product={{
              productId: product.id,
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              imageUrl: product.imageUrl,
              supplierName: product.supplier.name,
              weightGrams: product.weightGrams,
            }}
            disabled={product.stock === 0}
            className="px-4 py-2.5 text-xs"
          />
        </div>
      </div>
    </article>
  );
}
