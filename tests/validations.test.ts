import { describe, expect, it } from "vitest";
import { checkoutSchema, productSchema, supplierSchema } from "../lib/validations";

const validCheckout = {
  customerName: "Maria Silva",
  customerEmail: "maria@example.com",
  customerPhone: "+351 912 345 678",
  address: "Rua das Flores 10",
  postalCode: "1200-192",
  city: "Lisboa",
  country: "Portugal",
  notes: "",
  items: [{ productId: "product-1", quantity: 2 }],
};

const validProduct = {
  name: "Presunto Teste",
  slug: "presunto-teste",
  description: "Descrição suficientemente longa.",
  origin: "Alentejo",
  weightGrams: "1500",
  curingMonths: "24",
  priceCents: "12990",
  stock: "4",
  imageUrl: "https://images.unsplash.com/photo-1",
  supplierId: "supplier-1",
  active: true,
  featured: false,
};

describe("checkoutSchema", () => {
  it("aceita uma encomenda válida", () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
  });

  it("rejeita email inválido e carrinho vazio", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, customerEmail: "inválido" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validCheckout, items: [] }).success).toBe(false);
  });

  it("limita a quantidade por linha", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, items: [{ productId: "product-1", quantity: 11 }] }).success).toBe(false);
  });
});

describe("productSchema", () => {
  it("converte valores numéricos do formulário", () => {
    const result = productSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.priceCents).toBe(12990);
      expect(result.data.weightGrams).toBe(1500);
    }
  });

  it("rejeita imagens fora do domínio configurado", () => {
    expect(productSchema.safeParse({ ...validProduct, imageUrl: "https://example.com/imagem.jpg" }).success).toBe(false);
  });
});

describe("supplierSchema", () => {
  it("aceita apenas países suportados pelo onboarding", () => {
    const supplier = {
      name: "Produtor Teste",
      slug: "produtor-teste",
      email: "produtor@example.com",
      phone: "",
      description: "Descrição do produtor de teste.",
      region: "Alentejo",
      commissionBps: 1500,
      active: true,
    };
    expect(supplierSchema.safeParse({ ...supplier, country: "PT" }).success).toBe(true);
    expect(supplierSchema.safeParse({ ...supplier, country: "ES" }).success).toBe(true);
    expect(supplierSchema.safeParse({ ...supplier, country: "FR" }).success).toBe(false);
  });
});
