import { z } from "zod";
import { isAllowedImageUrl } from "./images";

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(3, "Indica o nome completo.").max(120),
  customerEmail: z.string().trim().email("Indica um email válido.").max(160),
  customerPhone: z.string().trim().min(9, "Indica um telefone válido.").max(30),
  address: z.string().trim().min(5, "Indica a morada.").max(200),
  postalCode: z.string().trim().min(4, "Indica o código postal.").max(12),
  city: z.string().trim().min(2, "Indica a localidade.").max(100),
  country: z.string().trim().min(2).max(80).default("Portugal"),
  notes: z.string().trim().max(500).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, "O carrinho está vazio.")
    .max(30),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const supplierSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa apenas letras minúsculas, números e hífens."),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(30).optional().default(""),
  description: z.string().trim().min(10).max(1000),
  region: z.string().trim().min(2).max(120),
  country: z.enum(["PT", "ES"]).default("PT"),
  commissionBps: z.coerce.number().int().min(0).max(10_000),
  active: z.coerce.boolean().optional().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa apenas letras minúsculas, números e hífens."),
  description: z.string().trim().min(10).max(2000),
  origin: z.string().trim().min(2).max(120),
  weightGrams: z.coerce.number().int().min(1).max(100_000),
  curingMonths: z.coerce.number().int().min(0).max(120),
  priceCents: z.coerce.number().int().min(1).max(100_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  imageUrl: z.string().max(1000).refine(
    isAllowedImageUrl,
    "Usa um ficheiro local em /images/ ou um URL HTTPS de uma fonte permitida.",
  ),
  supplierId: z.string().min(1),
  featured: z.coerce.boolean().optional().default(false),
  active: z.coerce.boolean().optional().default(true),
});
