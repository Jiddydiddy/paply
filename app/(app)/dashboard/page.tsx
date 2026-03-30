import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import MetricCard from "@/components/dashboard/MetricCard";
import CostTrendChart from "@/components/dashboard/CostTrendChart";
import SalaryBenchmarking from "@/components/dashboard/SalaryBenchmarking";
import Button from "@/components/ui/Button";
import { formatCurrency, calculateEmployerNI, formatDate } from "@/lib/utils";
import type { Employee, CostSnapshot } from "@/types";

async function getDashboardData(orgId: string) {
  const supabase = createClient();

  const [employeesRes, snapshotsRes, modulesRes, orgRes] = await Promise.all([
    supabase
      .from("employees")
      .select("*")
      .eq("organisation_id", orgId),
    supabase
      .from("cost_snapshots")
      .select("*")
      .eq("organisation_id", orgId)
      .order("snapshot_date", { ascending: true })
      .limit(6),
    supabase
      .from("organisation_modules")
      .select("module_id")
      .eq("organisation_id", orgId),
    supabase
      .from("organisations")
      .select("name, payrun_employer_id, plan_tier")
      .eq("id", orgId)
      .single(),
  ]);

  return {
    employees: (employeesRes.data ?? []) as Employee[],
    snapshots: (snapshotsRes.data ?? []) as CostSnapshot[],
    activeModuleCount: modulesRes.data?.length ?? 0,
    org: orgRes.data,
  };
}

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { employees, snapshots, activeModuleCount, org } =
    await getDashboardData(orgId);

  // ── Compute metrics ──────────────────────────────────────
  const totalMonthlyCost = employees.reduce((sum, emp) => {
    const monthly = emp.gross_salary / 12;
    const monthlyEmployerNI = calculateEmployerNI(emp.gross_salary) / 12;
    return sum + monthly + monthlyEmployerNI;
  }, 0);

  const headcount = employees.length;

  // Department aggregation for benchmarking
  const deptMap = new Map<string, { total: number; count: number }>();
  for (const emp of employees) {
    const dept = emp.department ?? "Uncategorised";
    const existing = deptMap.get(dept) ?? { total: 0, count: 0 };
    deptMap.set(dept, {
      total: existing.total + emp.gross_salary,
      count: existing.count + 1,
    });
  }
  const departments = Array.from(deptMap.entries()).map(([dept, data]) => ({
    department: dept,
    avg_salary: data.total / data.count,
    headcount: data.count,
  }));

  // Next payroll — placeholder (would come from Payrun.io in production)
  const nextPayrollDate = getNextMonthEnd();

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Dashboard</h1>
          <p className="text-sm text-cream-muted mt-0.5">
            {org?.name} · {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/payroll/new">
          <Button size="md">Run payroll</Button>
        </Link>
      </div>

      {/* Section A — Metric cards */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          label="People cost this month"
          value={formatCurrency(totalMonthlyCost)}
          subtext="Salary + employer NI"
          accent="coral"
          icon={
            <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-5 h-5">
              <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
            </svg>
          }
        />
        <MetricCard
          label="Headcount"
          value={String(headcount)}
          subtext={headcount === 1 ? "active employee" : "active employees"}
          icon={
            <svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
          }
        />
        <MetricCard
          label="Next payroll run"
          value={formatDate(nextPayrollDate)}
          subtext={org?.payrun_employer_id ? "Connected via Payrun.io" : "Configure payroll to activate"}
          icon={
            <svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
          }
        />
        <MetricCard
          label="Benefits active"
          value={String(activeModuleCount)}
          subtext={activeModuleCount === 1 ? "module activated" : "modules activated"}
          accent="green"
          icon={
            <svg viewBox="0 0 20 20" fill="#00E27A" className="w-5 h-5">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
          }
        />
      </div>

      {/* Section B — Cost trend chart */}
      <CostTrendChart snapshots={snapshots} />

      {/* Section C — Salary benchmarking */}
      <SalaryBenchmarking departments={departments} />

      {/* Section D — Quick actions */}
      <div className="grid grid-cols-3 gap-4">
        <Link href="/payroll/new">
          <div className="bg-coral-dim border border-coral/20 rounded-xl p-5 hover:bg-coral/20 transition-colors cursor-pointer group">
            <div className="w-10 h-10 bg-coral/20 rounded-lg flex items-center justify-center mb-3 group-hover:bg-coral/30 transition-colors">
              <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-5 h-5">
                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-cream">Run payroll</p>
            <p className="text-xs text-cream-muted mt-1">Process pay with automatic RTI</p>
          </div>
        </Link>

        <div
          className="bg-surface-hover border border-surface-border rounded-xl p-5 hover:bg-surface-border transition-colors cursor-pointer group"
          onClick={() => {}} // Opens add employee modal — handled client-side
        >
          <div className="w-10 h-10 bg-surface-border rounded-lg flex items-center justify-center mb-3 group-hover:bg-surface-hover transition-colors">
            <svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5">
              <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-cream">Add employee</p>
          <p className="text-xs text-cream-muted mt-1">Onboard a new team member</p>
        </div>

        <Link href="/reports">
          <div className="bg-surface-hover border border-surface-border rounded-xl p-5 hover:bg-surface-border transition-colors cursor-pointer group">
            <div className="w-10 h-10 bg-surface-border rounded-lg flex items-center justify-center mb-3 group-hover:bg-surface-hover transition-colors">
              <svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5">
                <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm2 10a1 1 0 10-2 0v3a1 1 0 102 0v-3zm2-3a1 1 0 011 1v5a1 1 0 11-2 0v-5a1 1 0 011-1zm4-1a1 1 0 10-2 0v6a1 1 0 102 0V8z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-cream">View reports</p>
            <p className="text-xs text-cream-muted mt-1">Cost analytics and exports</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

function getNextMonthEnd(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 28);
}
