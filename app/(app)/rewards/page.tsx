import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export default async function RewardsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Rewards & Recognition");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-coral-dim rounded-2xl flex items-center justify-center mx-auto">
          <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-8 h-8">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-cream">Rewards &amp; Recognition</h1>
        <p className="text-cream-muted">Celebrate your team with peer shoutouts, milestone rewards, and a points system that drives engagement. Available on the Scale plan and above.</p>
        <Link href="/settings" className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
          Upgrade to unlock
        </Link>
      </div>
    );
  }

  const features = [
    { icon: "📣", name: "Peer shoutouts", desc: "Let anyone in the team recognise great work publicly." },
    { icon: "🏆", name: "Milestone rewards", desc: "Automatic rewards for work anniversaries and achievements." },
    { icon: "⭐", name: "Points system", desc: "Earn and redeem points for gift cards and experiences." },
    { icon: "🎯", name: "Manager nominations", desc: "Nominate team members for monthly awards." },
    { icon: "📊", name: "Engagement insights", desc: "Track recognition trends and team morale over time." },
    { icon: "🔔", name: "Slack & Teams alerts", desc: "Shoutouts posted directly to your team channels." },
  ];

  const leaderboard = [
    { name: "No data yet", points: 0, badge: "—" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Rewards &amp; Recognition</h1>
          <p className="text-sm text-cream-muted mt-0.5">Celebrate great work and build a culture of appreciation.</p>
        </div>
        <button className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
          + Give a shoutout
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-coral-dim border border-coral/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-coral">0</p>
          <p className="text-xs text-cream-muted mt-1">Shoutouts this month</p>
        </div>
        <div className="bg-surface-hover border border-surface-border rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-cream">0</p>
          <p className="text-xs text-cream-muted mt-1">Points awarded</p>
        </div>
        <div className="bg-green-dim border border-green/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-green">0</p>
          <p className="text-xs text-cream-muted mt-1">Milestones this month</p>
        </div>
      </div>

      <div className="bg-surface-hover border border-surface-border rounded-xl p-8 text-center space-y-3">
        <Badge variant="muted">Coming soon</Badge>
        <p className="text-cream font-medium">Recognition feed is empty</p>
        <p className="text-cream-muted text-sm">Be the first to give a shoutout when this feature launches.</p>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-cream mb-4">What&apos;s included</h2>
        <div className="grid grid-cols-3 gap-4">
          {features.map((f) => (
            <Card key={f.name}>
              <div className="text-2xl mb-3">{f.icon}</div>
              <p className="font-semibold text-cream mb-1">{f.name}</p>
              <p className="text-sm text-cream-muted">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
