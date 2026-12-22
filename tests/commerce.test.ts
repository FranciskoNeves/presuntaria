import { describe, expect, it } from "vitest";
import { calculateLine, calculateOrderTotals } from "../lib/commerce";

describe("calculateLine", () => {
  it("calcula total, comissão e valor do fornecedor", () => {
    expect(calculateLine({ unitPriceCents: 10_000, quantity: 2, commissionBps: 1500 })).toEqual({
      unitPriceCents: 10_000,
      quantity: 2,
      commissionBps: 1500,
      lineTotalCents: 20_000,
      commissionCents: 3000,
      supplierAmountCents: 17_000,
    });
  });

  it("arredonda a comissão ao cêntimo mais próximo", () => {
    const line = calculateLine({ unitPriceCents: 999, quantity: 3, commissionBps: 1250 });
    expect(line.lineTotalCents).toBe(2997);
    expect(line.commissionCents).toBe(375);
    expect(line.supplierAmountCents).toBe(2622);
  });

  it("rejeita quantidades e comissões inválidas", () => {
    expect(() => calculateLine({ unitPriceCents: 100, quantity: 0, commissionBps: 1500 })).toThrow();
    expect(() => calculateLine({ unitPriceCents: 100, quantity: 1, commissionBps: 10_001 })).toThrow();
    expect(() => calculateLine({ unitPriceCents: -1, quantity: 1, commissionBps: 1500 })).toThrow();
  });
});

describe("calculateOrderTotals", () => {
  it("soma linhas de vários fornecedores", () => {
    expect(calculateOrderTotals([
      { unitPriceCents: 10_000, quantity: 1, commissionBps: 1000 },
      { unitPriceCents: 5000, quantity: 2, commissionBps: 2000 },
    ])).toEqual({
      totalCents: 20_000,
      commissionCents: 3000,
      supplierTotalCents: 17_000,
    });
  });
});
