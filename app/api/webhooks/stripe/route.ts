import { NextResponse } from "next/server";
import type Stripe from "stripe";
import {
  cancelPendingOrder,
  confirmOrderPaid,
  processOrderWorkflow,
} from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { isSuccessfulCheckoutEvent, shouldCancelPendingOrder } from "@/lib/stripe-events";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook não configurado." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      await request.text(),
      signature,
      webhookSecret,
    );
  } catch {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 400 });
  }

  try {
    if (isSuccessfulCheckoutEvent(event.type)) {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "paid") {
        const order = await prisma.order.findUnique({
          where: { stripeSessionId: session.id },
        });
        if (order) {
          const paymentIntentId = typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id;
          await confirmOrderPaid(order.id, paymentIntentId);
          await processOrderWorkflow(order.id);
        }
      }
    }

    if (shouldCancelPendingOrder(event.type)) {
      const session = event.data.object as Stripe.Checkout.Session;
      const order = await prisma.order.findUnique({
        where: { stripeSessionId: session.id },
      });
      if (order) await cancelPendingOrder(order.id);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Erro no webhook Stripe");
    return NextResponse.json({ error: "Erro ao processar o evento." }, { status: 500 });
  }
}
