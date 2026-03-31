import Stripe from "stripe";

// Lazy singleton — avoids crashing on import when key is not yet configured
let _stripe: Stripe | null = null;
export function getStripe(): Stripe | null {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-04-10",
      typescript: true,
    });
  }
  return _stripe;
}

// Keep named export for convenience in webhook handler
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export const PLAN_PRICE_IDS: Record<string, string> = {
  starter: process.env.STRIPE_PRICE_STARTER!,
  growth: process.env.STRIPE_PRICE_GROWTH!,
  scale: process.env.STRIPE_PRICE_SCALE!,
  enterprise: process.env.STRIPE_PRICE_ENTERPRISE!,
};

export async function createStripeCustomer(email: string, name: string) {
  const s = getStripe();
  if (!s) throw new Error("Stripe not configured");
  return s.customers.create({ email, name });
}

export async function createStripeSubscription(
  customerId: string,
  priceId: string
) {
  const s = getStripe();
  if (!s) throw new Error("Stripe not configured");
  return s.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    payment_behavior: "default_incomplete",
    payment_settings: { save_default_payment_method: "on_subscription" },
    expand: ["latest_invoice.payment_intent"],
  });
}
