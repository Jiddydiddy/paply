import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import BenefitsClient from "@/components/benefits/BenefitsClient";
import Link from "next/link";

export default async function BenefitsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Benefits Marketplace");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-coral-dim rounded-2xl flex items-center justify-center mx-auto text-2xl">
          ❤️
        </div>
        <h1 className="text-2xl font-bold text-cream">Benefits Marketplace</h1>
        <p className="text-cream-muted">
          Give your team access to health insurance, dental, cycle-to-work, EV
          salary sacrifice, and more. Available on the Growth plan and above.
        </p>
        <Link
          href="/settings"
          className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          Upgrade to Growth
        </Link>
      </div>
    );
  }

  return <BenefitsClient />;
}
