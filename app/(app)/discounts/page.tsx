import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export default async function DiscountsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Discounts");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-green-dim rounded-2xl flex items-center justify-center mx-auto">
          <svg viewBox="0 0 20 20" fill="#00E27A" className="w-8 h-8">
            <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-cream">Employee Discounts</h1>
        <p className="text-cream-muted">Give your team access to thousands of discounts on retail, dining, travel, and lifestyle brands. Available on the Growth plan and above.</p>
        <Link href="/settings" className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
          Upgrade to unlock
        </Link>
      </div>
    );
  }

  const categories = [
    {
      name: "Retail",
      icon: "🛍️",
      deals: ["20% off ASOS", "15% off M&S", "10% off John Lewis", "25% off The Body Shop"],
    },
    {
      name: "Dining",
      icon: "🍽️",
      deals: ["2-for-1 at Café Rouge", "25% off Pizza Express", "15% off Nando's", "10% off Wagamama"],
    },
    {
      name: "Travel",
      icon: "✈️",
      deals: ["Up to 30% off hotels", "10% off rail travel", "Exclusive cruise deals", "Airport lounge access"],
    },
    {
      name: "Entertainment",
      icon: "🎭",
      deals: ["Cinema tickets from £5", "Theme park discounts", "Theatre pre-sales", "Streaming bundles"],
    },
    {
      name: "Health & Fitness",
      icon: "💪",
      deals: ["Gym memberships from £15/mo", "25% off sports nutrition", "Discounted fitness trackers", "Yoga & pilates passes"],
    },
    {
      name: "Tech",
      icon: "📱",
      deals: ["Up to 15% off Apple", "10% off Samsung", "Exclusive Currys deals", "Software discounts"],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Employee Discounts</h1>
        <p className="text-sm text-cream-muted mt-0.5">Thousands of exclusive deals across retail, dining, travel, and more.</p>
      </div>

      <div className="bg-green-dim border border-green/20 rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-cream">Share with your team</p>
          <p className="text-xs text-cream-muted mt-0.5">Employees access discounts via their personal Paply login.</p>
        </div>
        <Badge variant="green">Active</Badge>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Card key={cat.name}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">{cat.icon}</span>
              <p className="font-semibold text-cream">{cat.name}</p>
            </div>
            <ul className="space-y-1.5">
              {cat.deals.map((d) => (
                <li key={d} className="text-xs text-cream-muted flex items-center gap-1.5">
                  <span className="text-green text-[10px]">✓</span>
                  {d}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
