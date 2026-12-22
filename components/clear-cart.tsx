"use client";

import { useEffect, useRef } from "react";
import { useCart } from "./cart-provider";

export function ClearCart() {
  const { clearCart } = useCart();
  const cleared = useRef(false);

  useEffect(() => {
    if (!cleared.current) {
      clearCart();
      cleared.current = true;
    }
  }, [clearCart]);

  return null;
}
