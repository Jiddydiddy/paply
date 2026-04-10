import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getStripe, PLAN_PRICE_IDS } from "@/lib/stripe";

type BillablePlan = "starter" | "growth" | "scale";

async function createSessionUrl(plan: BillablePlan): Promise<
  | { ok: true; url: string }
  | { ok: false; status: number; error: string }
> {
  const stripe = getStripe();
  if (!stripe) {
    return { ok: false, status: 500, error: "Stripe is not configured." };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, status: 401, error: "Unauthorised." };
  }

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) {
    return { ok: false, status: 400, error: "No organisation found." };
  }

  const priceId = PLAN_PRICE_IDS[plan];
  if (!priceId) {
    return {
      ok: false,
      status: 500,
      error: `Price not configured for plan "${plan}".`,
    };
  }

  const service = createServiceClient();
  const { data: org, error: orgErr } = await service
    .from("organisations")
    .select("id, name, stripe_customer_id")
    .eq("id", orgId)
    .single();
  if (orgErr || !org) {
    return { ok: false, status: 404, error: "Organisation not found." };
  }

  let customerId = org.stripe_customer_id as string | null;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? undefined,
      name: org.name ?? undefined,
      metadata: { organisation_id: orgId },
    });
    customerId = customer.id;
    await service
      .from("organisations")
      .update({ stripe_customer_id: customerId })
      .eq("id", orgId);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/api/stripe/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/signup?checkout=cancelled`,
    subscription_data: {
      metadata: { organisation_id: orgId, plan_tier: plan },
    },
    metadata: { organisation_id: orgId, plan_tier: plan },
    allow_promotion_codes: true,
  });

  if (!session.url) {
    return { ok: false, status: 500, error: "Checkout session missing URL." };
  }
  return { ok: true, url: session.url };
}

export async function POST(request: NextRequest) {
  try {
    const { plan } = (await request.json()) as { plan: BillablePlan };
    if (!plan || !["starter", "growth", "scale"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
    }
    const result = await createSessionUrl(plan);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ url: result.url });
  } catch (err) {
    console.error("[stripe/checkout] POST error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) {
      return NextResponse.redirect(new URL("/signup", request.url));
    }

    const service = createServiceClient();
    const { data: org } = await service
      .from("organisations")
      .select("plan_tier")
      .eq("id", orgId)
      .single();

    const planFromOrg = (org?.plan_tier as BillablePlan | undefined) ?? "growth";
    const plan: BillablePlan = ["starter", "growth", "scale"].includes(planFromOrg)
      ? planFromOrg
      : "growth";

    const result = await createSessionUrl(plan);
    if (!result.ok) {
      return NextResponse.redirect(new URL(`/signup?checkout=error`, request.url));
    }
    return NextResponse.redirect(result.url);
  } catch (err) {
    console.error("[stripe/checkout] GET error:", err);
    return NextResponse.redirect(new URL("/signup?checkout=error", request.url));
  }
}
