import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import { sendPaymentFailedEmail } from "@/lib/resend";
import type Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Stripe webhook verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const service = createServiceClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const orgId =
        (session.metadata?.organisation_id as string | undefined) ??
        (session.client_reference_id ?? undefined);
      const planTier = session.metadata?.plan_tier as
        | "starter"
        | "growth"
        | "scale"
        | undefined;

      if (orgId) {
        await service
          .from("organisations")
          .update({
            stripe_customer_id: (session.customer as string) ?? null,
            stripe_subscription_id: (session.subscription as string) ?? null,
            ...(planTier && { plan_tier: planTier }),
          })
          .eq("id", orgId);
      }
      break;
    }

    case "customer.subscription.created": {
      const subscription = event.data.object as Stripe.Subscription;
      await service
        .from("organisations")
        .update({
          stripe_subscription_id: subscription.id,
        })
        .eq("stripe_customer_id", subscription.customer as string);
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const priceId = subscription.items.data[0]?.price.id;
      const planTier = getPlanTierFromPriceId(priceId);

      await service
        .from("organisations")
        .update({
          stripe_subscription_id: subscription.id,
          ...(planTier && { plan_tier: planTier }),
        })
        .eq("stripe_customer_id", subscription.customer as string);
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      // Downgrade to starter (free) on cancellation
      await service
        .from("organisations")
        .update({
          plan_tier: "starter",
          stripe_subscription_id: null,
        })
        .eq("stripe_customer_id", subscription.customer as string);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;

      // Get org and user email
      const { data: org } = await service
        .from("organisations")
        .select("id, name")
        .eq("stripe_customer_id", customerId)
        .single();

      if (org) {
        // Get owner email from auth
        const { data: users } = await service.auth.admin.listUsers();
        const orgUsers = (users?.users ?? []).filter(
          (u) => u.app_metadata?.organisation_id === org.id
        );

        await Promise.allSettled(
          orgUsers.map((u) =>
            u.email
              ? sendPaymentFailedEmail(u.email, org.name)
              : Promise.resolve()
          )
        );
      }
      break;
    }

    default:
      // Unhandled event type — ignore
      break;
  }

  return NextResponse.json({ received: true });
}

function getPlanTierFromPriceId(
  priceId: string | undefined
): "starter" | "growth" | "scale" | "enterprise" | null {
  if (!priceId) return null;
  const map: Record<string, "starter" | "growth" | "scale" | "enterprise"> = {
    [process.env.STRIPE_PRICE_STARTER ?? ""]: "starter",
    [process.env.STRIPE_PRICE_GROWTH ?? ""]: "growth",
    [process.env.STRIPE_PRICE_SCALE ?? ""]: "scale",
    [process.env.STRIPE_PRICE_ENTERPRISE ?? ""]: "enterprise",
  };
  return map[priceId] ?? null;
}
