"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

export type CartProduct = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  supplierName: string;
  weightGrams: number;
};

export type CartItem = CartProduct & { quantity: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  totalCents: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (product: CartProduct, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const storageKey = "presuntaria-cart";
const emptyItems: CartItem[] = [];
const listeners = new Set<() => void>();
let cartItems: CartItem[] = [];
let loaded = false;

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number" &&
    typeof item.imageUrl === "string" &&
    typeof item.supplierName === "string" &&
    typeof item.weightGrams === "number" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  );
}

function readStoredCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]") as unknown;
    cartItems = Array.isArray(stored) ? stored.filter(isCartItem) : [];
  } catch {
    localStorage.removeItem(storageKey);
    cartItems = [];
  }
}

function loadCart() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  readStoredCart();
}

function getCartSnapshot() {
  loadCart();
  return cartItems;
}

function getServerCartSnapshot() {
  return emptyItems;
}

function emitCartChange() {
  listeners.forEach((listener) => listener());
}

function subscribeToCart(listener: () => void) {
  loadCart();
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== storageKey) return;
    readStoredCart();
    emitCartChange();
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function updateCart(update: (current: CartItem[]) => CartItem[]) {
  loadCart();
  cartItems = update(cartItems);
  localStorage.setItem(storageKey, JSON.stringify(cartItems));
  emitCartChange();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    totalCents: items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    isOpen,
    setIsOpen,
    addItem: (product, quantity = 1) => {
      updateCart((current) => {
        const existing = current.find((item) => item.productId === product.productId);
        if (existing) {
          return current.map((item) => item.productId === product.productId
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item);
        }
        return [...current, { ...product, quantity: Math.min(10, quantity) }];
      });
      setIsOpen(true);
    },
    removeItem: (productId) => {
      updateCart((current) => current.filter((item) => item.productId !== productId));
    },
    updateQuantity: (productId, quantity) => {
      updateCart((current) => current.map((item) => item.productId === productId
        ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) }
        : item));
    },
    clearCart: () => updateCart(() => []),
  }), [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart tem de ser usado dentro de CartProvider.");
  return context;
}
