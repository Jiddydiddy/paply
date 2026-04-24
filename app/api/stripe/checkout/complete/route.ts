import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";

// Retrieves a completed Checkout Session and writes the subscription details
// back to the organisation synchronously. Used as the Stripe `success_url`
// so the user doesn't race the webhook when they land on the onboarding page.
export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  try {
    const sessionId = request.nextUrl.searchParams.get("session_id");
    if (!sessionId) {
      return NextResponse.redirect(new URL("/onboarding/company", appUrl));
    }

    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.redirect(new URL("/onboarding/company", appUrl));
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const orgId = session.metadata?.organisation_id as string | undefined;
    const planTier = session.metadata?.plan_tier as
      | "starter"
      | "growth"
      | "scale"
      | undefined;

    if (orgId) {
      const service = createServiceClient();
      await service
        .from("organisations")
        .update({
          stripe_customer_id: (session.customer as string) ?? null,
          stripe_subscription_id: (session.subscription as string) ?? null,
          onboarding_status: "live",
          ...(planTier && { plan_tier: planTier }),
        })
        .eq("id", orgId);
    }

    return NextResponse.redirect(
      new URL("/dashboard?welcome=true", appUrl)
    );
  } catch (err) {
    console.error("[stripe/checkout/complete] error:", err);
    return NextResponse.redirect(
      new URL("/dashboard?welcome=true", appUrl)
    );
  }
}
