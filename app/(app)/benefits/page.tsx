import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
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
          href="/settings/billing"
          className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:bg-coral-hover transition-colors"
        >
          Upgrade to Growth
        </Link>
      </div>
    );
  }

  const benefits = [
    {
      icon: "🏥",
      name: "Health insurance",
      provider: "Bupa, AXA, Vitality",
      desc: "Private medical insurance for your team.",
      badge: "Popular",
    },
    {
      icon: "🦷",
      name: "Dental & optical",
      provider: "Denplan, Simplyhealth",
      desc: "Dental cover and optical allowances.",
      badge: null,
    },
    {
      icon: "🚲",
      name: "Cycle to work",
      provider: "Cyclescheme, Halfords",
      desc: "Save up to 42% on bikes and equipment via salary sacrifice.",
      badge: "Salary sacrifice",
    },
    {
      icon: "⚡",
      name: "EV salary sacrifice",
      provider: "Octopus EV, Onto",
      desc: "Electric vehicles via salary sacrifice. Huge NI savings for employer and employee.",
      badge: "Salary sacrifice",
    },
    {
      icon: "💻",
      name: "Tech scheme",
      provider: "Currys, Apple",
      desc: "Laptops, phones, and accessories via salary sacrifice.",
      badge: "Salary sacrifice",
    },
    {
      icon: "🧘",
      name: "Wellbeing",
      provider: "Calm, Headspace, Gympass",
      desc: "Mental health and fitness benefits.",
      badge: null,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Benefits Marketplace</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Perks and salary sacrifice schemes for your team.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {benefits.map((b) => (
          <Card key={b.name} className="hover:border-coral/30 transition-colors cursor-pointer">
            <div className="text-2xl mb-3">{b.icon}</div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="font-semibold text-cream">{b.name}</p>
              {b.badge && (
                <Badge variant={b.badge === "Popular" ? "coral" : "blue"}>
                  {b.badge}
                </Badge>
              )}
            </div>
            <p className="text-xs text-cream-muted mb-2">{b.provider}</p>
            <p className="text-sm text-cream-muted">{b.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
