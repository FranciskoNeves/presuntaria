export function formatPrice(cents: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const orderStatusLabels: Record<string, string> = {
  PENDING: "Pagamento pendente",
  PAID: "Paga",
  CANCELLED: "Cancelada",
};

export function getOrderTotalLabel(status: string) {
  if (status === "PAID") return "Total pago";
  if (status === "PENDING") return "Total a pagar";
  return "Total da encomenda";
}

export const fulfillmentStatusLabels: Record<string, string> = {
  AWAITING_PAYMENT: "A aguardar pagamento",
  PROCESSING: "Em preparação",
  SHIPPED: "Enviada",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelada",
};

export const payoutStatusLabels: Record<string, string> = {
  PENDING: "Pendente",
  PAID: "Paga aos fornecedores",
  FAILED: "Falhou",
  NOT_REQUIRED: "Simulada em demonstração",
};
