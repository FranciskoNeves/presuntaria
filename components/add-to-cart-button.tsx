"use client";

import { Plus } from "lucide-react";
import { useCart, type CartProduct } from "./cart-provider";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  product,
  quantity = 1,
  label = "Adicionar",
  disabled = false,
  className,
}: {
  product: CartProduct;
  quantity?: number;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const { addItem } = useCart();

  return (
    <button
      type="button"
      onClick={() => addItem(product, quantity)}
      disabled={disabled}
      className={cn("btn-primary", className)}
    >
      <Plus size={17} />
      {disabled ? "Esgotado" : label}
    </button>
  );
}
