import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { calculateEmployerCost } from "@/lib/utils";
import DashboardClient from "@/components/dashboard/DashboardClient";
import type { Employee, CostSnapshot } from "@/types";

async function getDashboardData(orgId: string) {
  const supabase = createClient();
  const [employeesRes, snapshotsRes, modulesRes, orgRes, updatesRes] = await Promise.all([
    supabase.from("employees").select("*").eq("organisation_id", orgId),
    supabase.from("cost_snapshots").select("*").eq("organisation_id", orgId).order("snapshot_date", { ascending: true }).limit(6),
    supabase.from("organisation_modules").select("module_id").eq("organisation_id", orgId),
    supabase.from("organisations").select("name, payrun_employer_id, plan_tier, companies_house_number").eq("id", orgId).single(),
    supabase.from("company_updates").select("id").eq("organisation_id", orgId).limit(1),
  ]);
  return {
    employees: (employeesRes.data ?? []) as Employee[],
    snapshots: (snapshotsRes.data ?? []) as CostSnapshot[],
    activeModuleCount: modulesRes.data?.length ?? 0,
    org: orgRes.data,
    hasSentUpdate: (updatesRes.data?.length ?? 0) > 0,
  };
}

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { employees, snapshots, activeModuleCount, org, hasSentUpdate } = await getDashboardData(orgId);

  const totalMonthlyCost = employees.reduce((sum, emp) => {
    return sum + calculateEmployerCost(emp) / 12;
  }, 0);

  const deptMap = new Map<string, { total: number; count: number }>();
  for (const emp of employees) {
    const dept = emp.department ?? "Uncategorised";
    const existing = deptMap.get(dept) ?? { total: 0, count: 0 };
    deptMap.set(dept, { total: existing.total + emp.gross_salary, count: existing.count + 1 });
  }
  const departments = Array.from(deptMap.entries()).map(([dept, data]) => ({
    department: dept,
    avg_salary: data.total / data.count,
    headcount: data.count,
  }));

  const now = new Date();
  const nextPayrollDate = new Date(now.getFullYear(), now.getMonth() + 1, 28).toISOString();

  const setupChecklist = {
    hasEmployees: employees.length > 0,
    hasCompanyDetails: !!org?.companies_house_number,
    activeModules: activeModuleCount,
  };

  return (
    <>
      {(employees.length === 0 || !org?.companies_house_number) && (
        <GettingStartedBanner
          orgName={org?.name ?? "Your organisation"}
          checklist={setupChecklist}
        />
      )}
      <DashboardClient
        totalMonthlyCost={totalMonthlyCost}
        headcount={employees.length}
        nextPayrollDate={nextPayrollDate}
        activeModuleCount={activeModuleCount}
        orgName={org?.name ?? "Your organisation"}
        orgId={orgId}
        isPayrunConfigured={!!org?.payrun_employer_id}
        snapshots={snapshots}
        departments={departments}
        hasCompanyDetails={!!org?.companies_house_number}
        hasSentUpdate={hasSentUpdate}
      />
    </>
  );
}

function GettingStartedBanner({
  orgName,
  checklist,
}: {
  orgName: string;
  checklist: { hasEmployees: boolean; hasCompanyDetails: boolean; activeModules: number };
}) {
  const steps = [
    { done: true, label: "Create your account", href: "#" },
    { done: checklist.hasCompanyDetails, label: "Add company details", href: "/settings" },
    { done: checklist.hasEmployees, label: "Add your first employee", href: "/employees" },
    { done: checklist.activeModules > 3, label: "Choose your modules", href: "/settings" },
  ];
  const completed = steps.filter((s) => s.done).length;

  return (
    <div className="mb-6 bg-surface border border-surface-border rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-cream mb-1">
            Welcome to Paply, {orgName} 🎉
          </h2>
          <p className="text-sm text-cream-muted">
            Complete these steps to get the most out of your platform.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-20 h-2 bg-surface-hover rounded-full overflow-hidden">
            <div
              className="h-full bg-green rounded-full transition-all"
              style={{ width: `${(completed / steps.length) * 100}%` }}
            />
          </div>
          <span className="text-xs text-cream-muted">{completed}/{steps.length}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {steps.map((step) => (
          <a
            key={step.label}
            href={step.done ? undefined : step.href}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
              step.done
                ? "bg-green-dim/30 border border-green/10"
                : "bg-surface-hover border border-surface-border hover:border-coral/30 cursor-pointer"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
              step.done
                ? "bg-green text-background font-bold"
                : "border-2 border-cream-muted/30"
            }`}>
              {step.done ? "✓" : ""}
            </span>
            <span className={`text-sm ${step.done ? "text-cream/60 line-through" : "text-cream font-medium"}`}>
              {step.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
