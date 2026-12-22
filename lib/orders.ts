import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { calculateLine, calculateOrderTotals } from "./commerce";
import { renderSupplierEmail, sendTransactionalEmail } from "./email";
import { prisma } from "./prisma";
import { getStripe, isDemoMode } from "./stripe";
import type { checkoutSchema } from "./validations";
import type { z } from "zod";

export const orderDetailsInclude = {
  items: {
    include: {
      product: true,
      supplier: true,
    },
  },
  payouts: {
    include: {
      supplier: true,
    },
  },
  supplierEmails: {
    include: {
      supplier: true,
    },
  },
} satisfies Prisma.OrderInclude;

export type OrderWithDetails = Prisma.OrderGetPayload<{
  include: typeof orderDetailsInclude;
}>;

export type CheckoutInput = z.infer<typeof checkoutSchema>;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
}

function createOrderNumber() {
  return `PR-${new Date().getFullYear()}-${randomBytes(8).toString("hex").toUpperCase()}`;
}

export async function createPendingOrder(input: CheckoutInput) {
  const quantities = new Map<string, number>();
  for (const item of input.items) {
    const quantity = (quantities.get(item.productId) ?? 0) + item.quantity;
    if (quantity > 10) throw new Error("A quantidade máxima por produto é 10.");
    quantities.set(item.productId, quantity);
  }

  const products = await prisma.product.findMany({
    where: {
      id: { in: [...quantities.keys()] },
      active: true,
    },
    include: { supplier: true },
  });

  if (products.length !== quantities.size) {
    throw new Error("Um dos produtos já não está disponível.");
  }

  const lines = products.map((product) => {
    const quantity = quantities.get(product.id) ?? 0;
    if (!product.supplier.active) throw new Error(`${product.name} não está disponível.`);
    if (product.stock < quantity) throw new Error(`Stock insuficiente para ${product.name}.`);
    if (!isDemoMode() && (!product.supplier.stripeAccountId || !product.supplier.stripeChargesEnabled)) {
      throw new Error(`O fornecedor de ${product.name} ainda não concluiu a configuração de pagamentos.`);
    }

    return {
      product,
      quantity,
      calculation: calculateLine({
        unitPriceCents: product.priceCents,
        quantity,
        commissionBps: product.supplier.commissionBps,
      }),
    };
  });

  const totals = calculateOrderTotals(
    lines.map((line) => ({
      unitPriceCents: line.product.priceCents,
      quantity: line.quantity,
      commissionBps: line.product.supplier.commissionBps,
    })),
  );

  const order = await prisma.$transaction(async (transaction) => {
    for (const line of lines) {
      const updated = await transaction.product.updateMany({
        where: { id: line.product.id, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (updated.count !== 1) {
        throw new Error(`Stock insuficiente para ${line.product.name}.`);
      }
    }

    return transaction.order.create({
      data: {
        orderNumber: createOrderNumber(),
        customerName: input.customerName,
        customerEmail: input.customerEmail.toLowerCase(),
        customerPhone: input.customerPhone,
        address: input.address,
        postalCode: input.postalCode,
        city: input.city,
        country: input.country,
        notes: input.notes || null,
        ...totals,
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            supplierId: line.product.supplierId,
            productName: line.product.name,
            unitPriceCents: line.product.priceCents,
            quantity: line.quantity,
            lineTotalCents: line.calculation.lineTotalCents,
            commissionCents: line.calculation.commissionCents,
            supplierAmountCents: line.calculation.supplierAmountCents,
          })),
        },
      },
    });
  });

  return prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: orderDetailsInclude,
  });
}

export async function createStripeCheckoutSession(orderId: string, origin: string) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true },
  });
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? origin;

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer_email: order.customerEmail,
    line_items: order.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "eur",
        unit_amount: item.unitPriceCents,
        product_data: { name: item.productName },
      },
    })),
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
    payment_intent_data: {
      metadata: { orderId: order.id, orderNumber: order.orderNumber },
      transfer_group: order.orderNumber,
    },
    success_url: `${appUrl}/encomenda/${order.orderNumber}?sucesso=1`,
    cancel_url: `${appUrl}/checkout?cancelado=1`,
  });

  if (!session.url) throw new Error("A Stripe não devolveu um URL de pagamento.");

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  return session.url;
}

export async function cancelPendingOrder(orderId: string) {
  await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findFirst({
      where: { id: orderId, status: "PENDING" },
      include: { items: true },
    });
    if (!order) return;

    for (const item of order.items) {
      await transaction.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    await transaction.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", fulfillmentStatus: "CANCELLED" },
    });
  });
}

export async function confirmOrderPaid(orderId: string, stripePaymentIntentId?: string) {
  await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new Error("Encomenda não encontrada.");
    if (order.status === "CANCELLED") throw new Error("Uma encomenda cancelada não pode ser paga.");

    if (order.status === "PAID") {
      if (stripePaymentIntentId && !order.stripePaymentIntentId) {
        await transaction.order.update({
          where: { id: order.id },
          data: { stripePaymentIntentId },
        });
      }
      return;
    }

    const supplierAmounts = new Map<string, number>();
    for (const item of order.items) {
      supplierAmounts.set(
        item.supplierId,
        (supplierAmounts.get(item.supplierId) ?? 0) + item.supplierAmountCents,
      );
    }

    await transaction.order.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        fulfillmentStatus: "PROCESSING",
        stripePaymentIntentId,
        payoutStatus: isDemoMode() ? "NOT_REQUIRED" : "PENDING",
      },
    });

    if (!isDemoMode()) {
      await transaction.payout.createMany({
        data: [...supplierAmounts].map(([supplierId, amountCents]) => ({
          orderId: order.id,
          supplierId,
          amountCents,
        })),
      });
    }

    await transaction.supplierEmail.createMany({
      data: [...supplierAmounts.keys()].map((supplierId) => ({
        orderId: order.id,
        supplierId,
      })),
    });
  });
}

export async function sendSupplierEmails(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { supplier: true } },
      supplierEmails: true,
    },
  });
  if (!order || order.status !== "PAID") return;

  const supplierIds = [...new Set(order.items.map((item) => item.supplierId))];

  for (const supplierId of supplierIds) {
    const existing = order.supplierEmails.find((email) => email.supplierId === supplierId);
    if (existing?.status === "SENT") continue;

    const items = order.items.filter((item) => item.supplierId === supplierId);
    const supplier = items[0]?.supplier;
    if (!supplier) continue;

    try {
      let resendId: string | null = null;
      if (!isDemoMode()) {
        const result = await sendTransactionalEmail({
          to: supplier.email,
          subject: `Nova encomenda ${order.orderNumber} — ${supplier.name}`,
          html: renderSupplierEmail({ order, supplier, items }),
        });
        resendId = result?.id ?? null;
      }

      await prisma.supplierEmail.upsert({
        where: { orderId_supplierId: { orderId, supplierId } },
        update: { status: "SENT", resendId, error: null, sentAt: new Date() },
        create: { orderId, supplierId, status: "SENT", resendId, sentAt: new Date() },
      });
    } catch (error) {
      await prisma.supplierEmail.upsert({
        where: { orderId_supplierId: { orderId, supplierId } },
        update: { status: "FAILED", error: errorMessage(error) },
        create: { orderId, supplierId, status: "FAILED", error: errorMessage(error) },
      });
    }
  }
}

export async function processOrderPayouts(orderId: string) {
  if (isDemoMode()) {
    await prisma.order.update({
      where: { id: orderId },
      data: { payoutStatus: "NOT_REQUIRED" },
    });
    return;
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payouts: { include: { supplier: true } } },
  });
  if (!order || order.status !== "PAID") return;

  for (const payout of order.payouts) {
    if (payout.status === "PAID") continue;

    try {
      if (!payout.supplier.stripeAccountId || !payout.supplier.stripeChargesEnabled) {
        throw new Error("O fornecedor não tem uma conta Stripe Connect ativa.");
      }

      const transfer = await getStripe().transfers.create(
        {
          amount: payout.amountCents,
          currency: "eur",
          destination: payout.supplier.stripeAccountId,
          transfer_group: order.orderNumber,
          description: `Presuntaria ${order.orderNumber} — ${payout.supplier.name}`,
          metadata: {
            orderId: order.id,
            orderNumber: order.orderNumber,
            supplierId: payout.supplierId,
            payoutId: payout.id,
          },
        },
        { idempotencyKey: `presuntaria-payout-${payout.id}` },
      );

      await prisma.payout.update({
        where: { id: payout.id },
        data: { status: "PAID", stripeTransferId: transfer.id, error: null },
      });
    } catch (error) {
      await prisma.payout.update({
        where: { id: payout.id },
        data: { status: "FAILED", error: errorMessage(error) },
      });
    }
  }

  const payouts = await prisma.payout.findMany({ where: { orderId } });
  const payoutStatus = payouts.length > 0 && payouts.every((payout) => payout.status === "PAID")
    ? "PAID"
    : payouts.some((payout) => payout.status === "FAILED")
      ? "FAILED"
      : "PENDING";

  await prisma.order.update({ where: { id: orderId }, data: { payoutStatus } });
}

export async function processOrderWorkflow(orderId: string) {
  await sendSupplierEmails(orderId);
  await processOrderPayouts(orderId);
}
