import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";

export async function GET(request: NextRequest) {
  try {
    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.redirect(new URL("/settings?billing=error", request.url));
    }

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
      .select("stripe_customer_id")
      .eq("id", orgId)
      .single();

    const customerId = org?.stripe_customer_id as string | null;
    if (!customerId) {
      return NextResponse.redirect(new URL("/api/stripe/checkout", request.url));
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${appUrl}/settings`,
    });

    return NextResponse.redirect(session.url);
  } catch (err) {
    console.error("[stripe/portal] error:", err);
    return NextResponse.redirect(new URL("/settings?billing=error", request.url));
  }
}
