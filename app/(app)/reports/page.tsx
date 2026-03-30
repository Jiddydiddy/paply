import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import type { CostSnapshot } from "@/types";

export default async function ReportsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Advanced Reporting");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-coral-dim rounded-2xl flex items-center justify-center mx-auto text-2xl">
          📋
        </div>
        <h1 className="text-2xl font-bold text-cream">Advanced Reporting</h1>
        <p className="text-cream-muted">
          Custom reports, board-ready cost packs, and data exports for your
          finance team. Available on the Scale plan and above.
        </p>
        <Link
          href="/settings/billing"
          className="inline-flex items-center gap-2 bg-coral text-white px-6 py-3 rounded-lg font-semibold hover:bg-coral-hover transition-colors"
        >
          Upgrade to Scale
        </Link>
      </div>
    );
  }

  const { data: snapshots } = await supabase
    .from("cost_snapshots")
    .select("*")
    .eq("organisation_id", orgId)
    .order("snapshot_date", { ascending: false });

  const snaps = (snapshots ?? []) as CostSnapshot[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Reports</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Cost analytics and payroll history.
        </p>
      </div>

      <Card noPadding>
        <div className="px-6 py-4 border-b border-surface-border">
          <h3 className="font-semibold text-cream">Payroll cost history</h3>
        </div>
        {snaps.length === 0 ? (
          <div className="p-8 text-center text-cream-muted text-sm">
            No payroll runs yet. Run your first payroll to start building history.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {["Period", "Payroll cost", "Benefits cost", "Total people cost", "Headcount", "Avg. salary"].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {snaps.map((s) => (
                <tr key={s.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors">
                  <td className="px-5 py-3.5 text-cream font-medium">
                    {formatDate(s.snapshot_date)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-cream">{formatCurrency(s.total_payroll_cost)}</td>
                  <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrency(s.total_benefits_cost)}</td>
                  <td className="px-5 py-3.5 font-mono font-semibold text-cream">{formatCurrency(s.total_people_cost)}</td>
                  <td className="px-5 py-3.5 text-cream-muted">{s.headcount}</td>
                  <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrency(s.avg_salary)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
