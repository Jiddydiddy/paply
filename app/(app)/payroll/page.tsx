import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CostSnapshot } from "@/types";

export default async function PayrollPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { data: snapshots } = await supabase
    .from("cost_snapshots")
    .select("*")
    .eq("organisation_id", orgId)
    .order("snapshot_date", { ascending: false });

  const snaps = (snapshots ?? []) as CostSnapshot[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Payroll</h1>
          <p className="text-sm text-cream-muted mt-0.5">
            {snaps.length} pay run{snaps.length !== 1 ? "s" : ""} on record
          </p>
        </div>
        <Link href="/payroll/new">
          <Button size="md">Run payroll</Button>
        </Link>
      </div>

      <Card noPadding>
        {snaps.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-cream-muted text-sm mb-4">
              No payroll runs yet. Run your first payroll to get started.
            </p>
            <Link href="/payroll/new">
              <Button size="md">Run first payroll</Button>
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {["Pay date", "Headcount", "Payroll cost", "People cost", "Avg. salary"].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {snaps.map((s) => (
                <tr key={s.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors">
                  <td className="px-5 py-3.5 font-medium text-cream">
                    {formatDate(s.snapshot_date)}
                  </td>
                  <td className="px-5 py-3.5 text-cream-muted">{s.headcount}</td>
                  <td className="px-5 py-3.5 font-mono text-cream">{formatCurrency(s.total_payroll_cost)}</td>
                  <td className="px-5 py-3.5 font-mono font-semibold text-cream">{formatCurrency(s.total_people_cost)}</td>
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
