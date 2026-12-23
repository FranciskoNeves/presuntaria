import { Resend } from "resend";
import { formatPrice } from "./utils";

let resend: Resend | null = null;

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY não está configurada.");
  resend ??= new Resend(apiKey);
  return resend;
}

export async function sendTransactionalEmail(input: { to: string; subject: string; html: string }) {
  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM não está configurado.");

  const { data, error } = await getResend().emails.send({
    from,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });

  if (error) throw new Error(error.message);
  return data;
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });
}

export function renderSupplierEmail(input: {
  order: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    postalCode: string;
    city: string;
    country: string;
    notes: string | null;
  };
  supplier: { name: string };
  items: Array<{ productName: string; quantity: number; lineTotalCents: number }>;
}) {
  const rows = input.items
    .map(
      (item) => `<tr>
        <td style="padding:12px 0;border-bottom:1px solid rgba(56,32,11,0.15)">${escapeHtml(item.productName)}</td>
        <td style="padding:12px 0;border-bottom:1px solid rgba(56,32,11,0.15);text-align:center">${item.quantity}</td>
        <td style="padding:12px 0;border-bottom:1px solid rgba(56,32,11,0.15);text-align:right">${formatPrice(item.lineTotalCents)}</td>
      </tr>`,
    )
    .join("");
  const total = input.items.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const notes = input.order.notes
    ? `<p><strong>Notas:</strong> ${escapeHtml(input.order.notes)}</p>`
    : "";

  return `<!doctype html>
  <html lang="pt">
    <body style="margin:0;background:#ffffff;font-family:Arial,sans-serif;color:#38200b">
      <div style="max-width:640px;margin:0 auto;padding:32px 20px">
        <div style="background:#ffffff;padding:32px;border:1px solid rgba(56,32,11,0.15)">
          <p style="color:#b94700;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">Presuntaria</p>
          <h1 style="font-family:Georgia,serif;font-size:28px">Nova encomenda ${escapeHtml(input.order.orderNumber)}</h1>
          <p>Olá, ${escapeHtml(input.supplier.name)}. Recebeste uma nova encomenda através da Presuntaria. Prepara os produtos e trata do envio para a morada abaixo.</p>
          <table style="width:100%;border-collapse:collapse;margin:24px 0">
            <thead><tr style="color:#38200b;font-size:12px;text-transform:uppercase"><th style="text-align:left">Produto</th><th>Qtd.</th><th style="text-align:right">Total</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <p style="text-align:right;font-size:18px"><strong>Total dos produtos: ${formatPrice(total)}</strong></p>
          <hr style="border:0;border-top:1px solid rgba(56,32,11,0.15);margin:24px 0">
          <h2 style="font-size:18px">Dados de envio</h2>
          <p><strong>${escapeHtml(input.order.customerName)}</strong><br>
          ${escapeHtml(input.order.address)}<br>
          ${escapeHtml(input.order.postalCode)} ${escapeHtml(input.order.city)}<br>
          ${escapeHtml(input.order.country)}</p>
          <p>${escapeHtml(input.order.customerEmail)}<br>${escapeHtml(input.order.customerPhone)}</p>
          ${notes}
        </div>
      </div>
    </body>
  </html>`;
}
