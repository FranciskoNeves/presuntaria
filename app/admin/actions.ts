"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearAdminSession,
  createAdminSession,
  requireAdmin,
  verifyAdminCredentials,
} from "@/lib/auth";
import { processOrderPayouts, sendSupplierEmails } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { getStripe, isDemoMode } from "@/lib/stripe";
import { loginSchema, productSchema, supplierSchema } from "@/lib/validations";

export type ActionState = { error?: string; success?: string };

function formValues(formData: FormData): Record<string, unknown> {
  return Object.fromEntries(formData.entries());
}

function validationMessage(error: { issues: Array<{ message: string }> }) {
  return error.issues[0]?.message ?? "Revê os dados indicados.";
}

export async function loginAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(formValues(formData));
  if (!parsed.success) return { error: "Indica um email e uma password válidos." };
  if (!verifyAdminCredentials(parsed.data.email, parsed.data.password)) {
    return { error: "Credenciais inválidas." };
  }

  try {
    await createAdminSession(parsed.data.email);
  } catch {
    return { error: "A autenticação não está configurada. Define AUTH_SECRET, ADMIN_EMAIL e ADMIN_PASSWORD." };
  }
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function saveSupplierAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const supplierId = formData.get("id")?.toString();
  const values = formValues(formData);
  values.active = formData.has("active");
  const parsed = supplierSchema.safeParse(values);
  if (!parsed.success) return { error: validationMessage(parsed.error) };

  try {
    if (supplierId) {
      await prisma.supplier.update({ where: { id: supplierId }, data: parsed.data });
    } else {
      await prisma.supplier.create({ data: parsed.data });
    }
  } catch {
    return { error: "Não foi possível guardar. Verifica se o slug ou email já estão a ser usados." };
  }

  revalidatePath("/admin/fornecedores");
  revalidatePath("/");
  redirect("/admin/fornecedores");
}

export async function saveProductAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const productId = formData.get("id")?.toString();
  const values = formValues(formData);
  values.active = formData.has("active");
  values.featured = formData.has("featured");
  values.priceCents = Math.round(Number(values.price) * 100);
  delete values.price;
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) return { error: validationMessage(parsed.error) };

  try {
    if (productId) {
      await prisma.product.update({ where: { id: productId }, data: parsed.data });
    } else {
      await prisma.product.create({ data: parsed.data });
    }
  } catch {
    return { error: "Não foi possível guardar. Verifica o slug, o fornecedor e os valores indicados." };
  }

  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
  revalidatePath("/");
  redirect("/admin/produtos");
}

export async function stripeSupplierAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  if (isDemoMode()) return { error: "O onboarding está desativado em modo de demonstração." };
  const supplierId = formData.get("supplierId")?.toString();
  const intent = formData.get("intent")?.toString();
  if (!supplierId) return { error: "Fornecedor não indicado." };

  const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
  if (!supplier) return { error: "Fornecedor não encontrado." };

  if (intent === "refresh") {
    try {
      if (!supplier.stripeAccountId) return { error: "Este fornecedor ainda não tem uma conta Stripe Connect." };
      const account = await getStripe().accounts.retrieve(supplier.stripeAccountId);
      await prisma.supplier.update({
        where: { id: supplier.id },
        data: { stripeChargesEnabled: account.charges_enabled },
      });
      revalidatePath("/admin/fornecedores");
      return { success: account.charges_enabled ? "Conta ativa e pronta a receber transfers." : "A conta ainda tem tarefas de configuração pendentes." };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Não foi possível consultar a Stripe." };
    }
  }

  let accountUrl: string;
  try {
    let accountId = supplier.stripeAccountId;
    if (!accountId) {
      const account = await getStripe().accounts.create({
        type: "express",
        country: supplier.country as "PT" | "ES",
        email: supplier.email,
        business_type: "company",
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: { supplierId: supplier.id },
      });
      accountId = account.id;
      await prisma.supplier.update({
        where: { id: supplier.id },
        data: { stripeAccountId: accountId, stripeChargesEnabled: account.charges_enabled },
      });
    }

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
    const link = await getStripe().accountLinks.create({
      account: accountId,
      refresh_url: `${appUrl}/admin/fornecedores`,
      return_url: `${appUrl}/admin/fornecedores`,
      type: "account_onboarding",
    });
    accountUrl = link.url;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Não foi possível iniciar o onboarding Stripe." };
  }

  revalidatePath("/admin/fornecedores");
  redirect(accountUrl);
}

export async function updateFulfillmentAction(formData: FormData) {
  await requireAdmin();
  const orderId = formData.get("orderId")?.toString();
  const status = formData.get("status")?.toString();
  const allowed = ["PROCESSING", "SHIPPED", "DELIVERED"];
  if (!orderId || !status || !allowed.includes(status)) throw new Error("Estado inválido.");

  const updated = await prisma.order.updateMany({
    where: { id: orderId, status: "PAID" },
    data: { fulfillmentStatus: status },
  });
  if (updated.count !== 1) throw new Error("Apenas encomendas pagas podem atualizar o envio.");
  revalidatePath(`/admin/encomendas/${orderId}`);
  revalidatePath("/admin/encomendas");
}

export async function retryPayoutsAction(formData: FormData) {
  await requireAdmin();
  const orderId = formData.get("orderId")?.toString();
  if (!orderId) throw new Error("Encomenda não indicada.");
  await processOrderPayouts(orderId);
  revalidatePath(`/admin/encomendas/${orderId}`);
}

export async function resendEmailsAction(formData: FormData) {
  await requireAdmin();
  const orderId = formData.get("orderId")?.toString();
  if (!orderId) throw new Error("Encomenda não indicada.");
  await sendSupplierEmails(orderId);
  revalidatePath(`/admin/encomendas/${orderId}`);
}
