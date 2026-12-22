const successfulCheckoutEvents = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

const cancelledCheckoutEvents = new Set([
  "checkout.session.expired",
  "checkout.session.async_payment_failed",
]);

export function isSuccessfulCheckoutEvent(eventType: string) {
  return successfulCheckoutEvents.has(eventType);
}

export function shouldCancelPendingOrder(eventType: string) {
  return cancelledCheckoutEvents.has(eventType);
}
