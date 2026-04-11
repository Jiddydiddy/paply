import Link from "next/link";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PayrollPageClient from "@/components/payroll/PayrollPageClient";
import type { Employee, CostSnapshot } from "@/types";
import { ArrowRight, FileText, Building2 } from "lucide-react";

export default async function PayrollPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  const [employeesRes, snapshotsRes, orgRes, payrollPendingRes, pensionPendingRes] =
    await Promise.all([
      supabase.from("employees").select("*").eq("organisation_id", orgId).order("last_name"),
      supabase.from("cost_snapshots").select("*").eq("organisation_id", orgId).order("snapshot_date", { ascending: false }),
      supabase.from("organisations").select("name, pension_provider").eq("id", orgId).single(),
      service
        .from("payroll_changes")
        .select("id", { count: "exact", head: true })
        .eq("organisation_id", orgId)
        .is("included_in_report_at", null),
      service
        .from("pension_requests")
        .select("id", { count: "exact", head: true })
        .eq("organisation_id", orgId)
        .in("status", ["approved_ss", "approved_no_ss"])
        .is("report_submitted_at", null),
    ]);

  const employees = (employeesRes.data ?? []) as Employee[];
  const snapshots = (snapshotsRes.data ?? []) as CostSnapshot[];
  const orgName = orgRes.data?.name ?? "Your organisation";
  const pensionProvider = (orgRes.data as { pension_provider?: string | null } | null)?.pension_provider ?? null;

  const pendingPayrollChanges = payrollPendingRes.count ?? 0;
  const pendingPensionReport = pensionPendingRes.count ?? 0;

  return (
    <div className="space-y-6">
      {/* Report shortcut cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Link
          href="/payroll/report"
          className="group bg-surface border border-surface-border rounded-2xl p-5 hover:border-coral/40 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-coral-dim border border-coral/30 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-coral" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-cream">Payroll report</p>
                <p className="text-xs text-cream-muted mt-0.5">
                  {pendingPayrollChanges === 0
                    ? "No pending changes this period"
                    : `${pendingPayrollChanges} pending change${pendingPayrollChanges === 1 ? "" : "s"} waiting to be filed`}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cream-muted group-hover:text-coral transition-colors flex-shrink-0" />
          </div>
        </Link>

        <Link
          href="/payroll/pension-report"
          className="group bg-surface border border-surface-border rounded-2xl p-5 hover:border-coral/40 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-green-dim border border-green/30 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-green" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-cream">
                  Pension provider report
                  {pensionProvider && (
                    <span className="text-cream-muted font-normal ml-1">· {pensionProvider}</span>
                  )}
                </p>
                <p className="text-xs text-cream-muted mt-0.5">
                  {pendingPensionReport === 0
                    ? "No approved changes awaiting submission"
                    : `${pendingPensionReport} pension change${pendingPensionReport === 1 ? "" : "s"} ready to send`}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cream-muted group-hover:text-coral transition-colors flex-shrink-0" />
          </div>
        </Link>
      </div>

      <PayrollPageClient
        employees={employees}
        snapshots={snapshots}
        orgName={orgName}
      />
    </div>
  );
}
