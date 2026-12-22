"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart, type CartProduct } from "./cart-provider";

export function ProductPurchase({ product, stock }: { product: CartProduct; stock: number }) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const maxQuantity = Math.min(10, stock);

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="flex h-12 items-center justify-between rounded-full border border-ink/15 bg-white px-2 sm:w-36">
        <button
          type="button"
          onClick={() => setQuantity((current) => Math.max(1, current - 1))}
          className="rounded-full p-2 hover:bg-cream disabled:opacity-30"
          disabled={quantity <= 1 || stock === 0}
          aria-label="Diminuir quantidade"
        >
          <Minus size={16} />
        </button>
        <span className="text-sm font-bold">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))}
          className="rounded-full p-2 hover:bg-cream disabled:opacity-30"
          disabled={quantity >= maxQuantity || stock === 0}
          aria-label="Aumentar quantidade"
        >
          <Plus size={16} />
        </button>
      </div>
      <button
        type="button"
        onClick={() => addItem(product, quantity)}
        disabled={stock === 0}
        className="btn-primary h-12 flex-1"
      >
        <ShoppingBag size={18} />
        {stock === 0 ? "Produto esgotado" : "Adicionar ao carrinho"}
      </button>
    </div>
  );
}
