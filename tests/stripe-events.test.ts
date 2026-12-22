import { describe, expect, it } from "vitest";
import { isSuccessfulCheckoutEvent, shouldCancelPendingOrder } from "../lib/stripe-events";

describe("Stripe checkout event classification", () => {
  it("recognizes only successful checkout events", () => {
    expect(isSuccessfulCheckoutEvent("checkout.session.completed")).toBe(true);
    expect(isSuccessfulCheckoutEvent("checkout.session.async_payment_succeeded")).toBe(true);
    expect(isSuccessfulCheckoutEvent("checkout.session.async_payment_failed")).toBe(false);
    expect(isSuccessfulCheckoutEvent("checkout.session.expired")).toBe(false);
  });

  it("cancels pending orders after expiration or failed asynchronous payment", () => {
    expect(shouldCancelPendingOrder("checkout.session.expired")).toBe(true);
    expect(shouldCancelPendingOrder("checkout.session.async_payment_failed")).toBe(true);
    expect(shouldCancelPendingOrder("checkout.session.completed")).toBe(false);
    expect(shouldCancelPendingOrder("checkout.session.async_payment_succeeded")).toBe(false);
    expect(shouldCancelPendingOrder("payment_intent.payment_failed")).toBe(false);
  });
});
