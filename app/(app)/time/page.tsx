import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import { Card } from "@/components/ui/Card";
import Link from "next/link";

export default async function TimePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Time Management");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-surface-hover border border-surface-border rounded-2xl flex items-center justify-center mx-auto">
          <svg viewBox="0 0 20 20" fill="#9A9891" className="w-8 h-8">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-cream">Time Management</h1>
        <p className="text-cream-muted">Track time, manage timesheets, and handle holiday and absence requests — all in one place. Available on the Growth plan and above.</p>
        <Link href="/settings" className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
          Upgrade to unlock
        </Link>
      </div>
    );
  }

  const features = [
    { icon: "⏱️", name: "Time tracking", desc: "Clock in/out with real-time tracking per project and task." },
    { icon: "📋", name: "Timesheets", desc: "Weekly timesheets with manager approval workflow." },
    { icon: "🏖️", name: "Holiday requests", desc: "Self-service holiday booking with allowance tracking." },
    { icon: "🤒", name: "Absence management", desc: "Log and track sick days, compassionate leave, and more." },
    { icon: "📊", name: "Attendance reports", desc: "Spot patterns in absence and lateness across your team." },
    { icon: "🔗", name: "Payroll sync", desc: "Hours and absences automatically sync to your payroll run." },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Time Management</h1>
        <p className="text-sm text-cream-muted mt-0.5">Timesheets, holidays, and absence — all connected to payroll.</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {features.map((f) => (
          <Card key={f.name}>
            <div className="text-2xl mb-3">{f.icon}</div>
            <p className="font-semibold text-cream mb-1">{f.name}</p>
            <p className="text-sm text-cream-muted">{f.desc}</p>
          </Card>
        ))}
      </div>
      <div className="bg-surface border border-surface-border rounded-xl p-8 flex flex-col items-center text-center space-y-4">
        <div className="w-14 h-14 bg-surface-hover border border-surface-border rounded-2xl flex items-center justify-center">
          <svg viewBox="0 0 20 20" fill="#9A9891" className="w-7 h-7">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        </div>
        <div>
          <p className="text-cream font-semibold text-base">Full time tools coming soon</p>
          <p className="text-cream-muted text-sm mt-1 max-w-sm">
            Clock-in, timesheets, holiday requests, and absence tracking — launching later this year. Your team data will sync automatically.
          </p>
        </div>
        <a
          href="mailto:hello@paply.co.uk?subject=Time%20Management%20Early%20Access"
          className="inline-flex items-center gap-2 bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Request early access
        </a>
      </div>
    </div>
  );
}
