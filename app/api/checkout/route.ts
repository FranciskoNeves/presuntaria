import { NextResponse } from "next/server";
import {
  cancelPendingOrder,
  createPendingOrder,
  createStripeCheckoutSession,
  confirmOrderPaid,
  processOrderWorkflow,
} from "@/lib/orders";
import { isDemoMode } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Revê os dados indicados." },
      { status: 400 },
    );
  }

  let order;
  try {
    order = await createPendingOrder(parsed.data);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não foi possível criar a encomenda." },
      { status: 400 },
    );
  }

  if (isDemoMode()) {
    try {
      await confirmOrderPaid(order.id);
      await processOrderWorkflow(order.id);
      return NextResponse.json({ url: `/encomenda/${order.orderNumber}?sucesso=1&demo=1` });
    } catch (error) {
      console.error(error instanceof Error ? error.message : "Erro no checkout de demonstração");
      return NextResponse.json(
        { error: "Não foi possível concluir a encomenda de demonstração." },
        { status: 500 },
      );
    }
  }

  try {
    const url = await createStripeCheckoutSession(order.id, new URL(request.url).origin);
    return NextResponse.json({ url });
  } catch (error) {
    await cancelPendingOrder(order.id);
    console.error(error instanceof Error ? error.message : "Erro ao criar sessão Stripe");
    return NextResponse.json(
      { error: "Não foi possível iniciar o pagamento. Tenta novamente." },
      { status: 500 },
    );
  }
}
