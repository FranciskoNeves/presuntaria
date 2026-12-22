import Stripe from "stripe";

let stripe: Stripe | null = null;

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY não está configurada.");
  }

  stripe ??= new Stripe(secretKey);
  return stripe;
}

export function isDemoMode() {
  return process.env.DEMO_MODE === "true";
}
