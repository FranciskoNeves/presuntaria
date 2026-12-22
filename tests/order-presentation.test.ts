import { describe, expect, it } from "vitest";
import { getOrderTotalLabel } from "../lib/utils";

describe("order total label", () => {
  it("matches the payment status", () => {
    expect(getOrderTotalLabel("PAID")).toBe("Total pago");
    expect(getOrderTotalLabel("PENDING")).toBe("Total a pagar");
    expect(getOrderTotalLabel("CANCELLED")).toBe("Total da encomenda");
  });
});
