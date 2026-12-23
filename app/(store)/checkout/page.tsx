import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { isDemoMode } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelado?: string }>;
}) {
  const { cancelado } = await searchParams;

  return (
    <div className="container-shell py-12 sm:py-16">
      <div className="mb-10 max-w-2xl">
        <p className="eyebrow">Última etapa</p>
        <h1 className="display-title mt-3 text-5xl sm:text-6xl">Finalizar encomenda.</h1>
        <p className="mt-4 text-sm leading-6 text-ink/70">Confirma a morada e os produtos. Depois do pagamento, cada fornecedor recebe diretamente a sua parte da encomenda.</p>
      </div>
      <CheckoutForm demoMode={isDemoMode()} cancelled={cancelado === "1"} />
    </div>
  );
}
