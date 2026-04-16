import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import BenefitsClient from "@/components/benefits/BenefitsClient";
import Link from "next/link";

export interface CustomBenefit {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  url: string | null;
  category: string;
}

export interface BenefitClickStat {
  benefit_name: string;
  benefit_id: string;
  clicks: number;
}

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

  const service = createServiceClient();

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [customRes, clicksRes] = await Promise.all([
    service
      .from("custom_benefits")
      .select("id, name, description, icon, url, category")
      .eq("organisation_id", orgId)
      .eq("active", true)
      .order("created_at", { ascending: false }),
    service
      .from("benefit_clicks")
      .select("benefit_name, benefit_id")
      .eq("organisation_id", orgId)
      .gte("clicked_at", thirtyDaysAgo),
  ]);

  const customBenefits: CustomBenefit[] = (customRes.data ?? []).map((b) => ({
    id: b.id as string,
    name: b.name as string,
    description: (b.description as string | null) ?? null,
    icon: (b.icon as string) ?? "🎁",
    url: (b.url as string | null) ?? null,
    category: (b.category as string) ?? "Other",
  }));

  // Aggregate clicks by benefit_name
  const clickMap = new Map<string, { id: string; count: number }>();
  for (const row of clicksRes.data ?? []) {
    const name = row.benefit_name as string;
    const id = row.benefit_id as string;
    const existing = clickMap.get(name);
    clickMap.set(name, {
      id: existing?.id ?? id,
      count: (existing?.count ?? 0) + 1,
    });
  }
  const clickStats: BenefitClickStat[] = Array.from(clickMap.entries())
    .map(([name, { id, count }]) => ({ benefit_name: name, benefit_id: id, clicks: count }))
    .sort((a, b) => b.clicks - a.clicks);

  return (
    <BenefitsClient
      customBenefits={customBenefits}
      clickStats={clickStats}
      totalClicks30d={clicksRes.data?.length ?? 0}
    />
  );
}
