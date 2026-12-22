import { describe, expect, it } from "vitest";
import { escapeHtml, renderSupplierEmail } from "../lib/email";

describe("supplier email", () => {
  it("escapa conteúdo fornecido pelo cliente", () => {
    expect(escapeHtml('<script>"&')).toBe("&lt;script&gt;&quot;&amp;");
  });

  it("inclui apenas os itens e os dados necessários ao fornecedor", () => {
    const html = renderSupplierEmail({
      order: {
        orderNumber: "PR-2026-ABC123",
        customerName: "Maria <Silva>",
        customerEmail: "maria@example.com",
        customerPhone: "912345678",
        address: "Rua A 10",
        postalCode: "1000-001",
        city: "Lisboa",
        country: "Portugal",
        notes: "Ligar antes da entrega",
      },
      supplier: { name: "Produtor Teste" },
      items: [{ productName: "Presunto Teste", quantity: 2, lineTotalCents: 10000 }],
    });

    expect(html).toContain("PR-2026-ABC123");
    expect(html).toContain("Maria &lt;Silva&gt;");
    expect(html).toContain("Presunto Teste");
    expect(html).toContain("Ligar antes da entrega");
    expect(html).not.toContain("commissionCents");
  });
});
