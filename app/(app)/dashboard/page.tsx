import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { calculateEmployerNI } from "@/lib/utils";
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
    return sum + emp.gross_salary / 12 + calculateEmployerNI(emp.gross_salary) / 12;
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

  return (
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
  );
}
