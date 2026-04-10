import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const orgId: string | undefined =
    user.app_metadata?.organisation_id ?? user.user_metadata?.organisation_id;

  if (!orgId) {
    redirect("/signup");
  }

  const { data: org } = await supabase
    .from("organisations")
    .select("stripe_subscription_id, plan_tier")
    .eq("id", orgId)
    .single();

  // Unpaid orgs are bounced to Stripe Checkout.
  // Enterprise orgs are skipped — they're sales-led and won't have a subscription.
  if (
    org &&
    org.plan_tier !== "enterprise" &&
    !org.stripe_subscription_id
  ) {
    redirect("/api/stripe/checkout");
  }

  return <>{children}</>;
}
