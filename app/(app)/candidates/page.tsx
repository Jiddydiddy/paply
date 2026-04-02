import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export default async function CandidatesPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Candidate Management");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-surface-hover border border-surface-border rounded-2xl flex items-center justify-center mx-auto">
          <svg viewBox="0 0 20 20" fill="#9A9891" className="w-8 h-8">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-cream">Candidate Management</h1>
        <p className="text-cream-muted">Post jobs, track applicants, schedule interviews, and manage your hiring pipeline end-to-end. Available on the Growth plan and above.</p>
        <Link href="/settings" className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
          Upgrade to unlock
        </Link>
      </div>
    );
  }

  const stages = [
    { label: "Applied", count: 0, color: "bg-cream-muted/20" },
    { label: "Screening", count: 0, color: "bg-blue-500/20" },
    { label: "Interview", count: 0, color: "bg-coral/20" },
    { label: "Offer", count: 0, color: "bg-green-dim" },
  ];

  const features = [
    { icon: "📢", name: "Job postings", desc: "Publish roles to your careers page and job boards." },
    { icon: "📥", name: "Application tracking", desc: "All applications in one place with status tracking." },
    { icon: "📅", name: "Interview scheduling", desc: "Coordinate interviews with calendar integrations." },
    { icon: "✉️", name: "Candidate comms", desc: "Templated emails for every stage of the pipeline." },
    { icon: "🤝", name: "Offer management", desc: "Send, track, and manage offer letters digitally." },
    { icon: "🔄", name: "Onboarding handoff", desc: "Convert accepted offers straight into employee records." },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Candidate Management</h1>
          <p className="text-sm text-cream-muted mt-0.5">Your hiring pipeline from application to offer.</p>
        </div>
        <button className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
          + Post a job
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stages.map((s) => (
          <div key={s.label} className={`${s.color} border border-surface-border rounded-xl p-4`}>
            <p className="text-xs text-cream-muted mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-cream">{s.count}</p>
            <p className="text-xs text-cream-muted">candidates</p>
          </div>
        ))}
      </div>

      <div className="bg-surface-hover border border-surface-border rounded-xl p-8 text-center space-y-3">
        <Badge variant="muted">Coming soon</Badge>
        <p className="text-cream font-medium">No active roles yet</p>
        <p className="text-cream-muted text-sm">Post your first job to start building a pipeline.</p>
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
