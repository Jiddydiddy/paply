import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkModuleAccess } from "@/lib/middleware/checkModuleAccess";
import SalaryBenchmarking from "@/components/dashboard/SalaryBenchmarking";
import Link from "next/link";
import type { Employee } from "@/types";

export default async function BenchmarkingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const hasAccess = await checkModuleAccess(orgId, "Benchmarking");

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto pt-16 text-center space-y-6">
        <div className="w-16 h-16 bg-coral-dim rounded-2xl flex items-center justify-center mx-auto text-2xl">
          📊
        </div>
        <h1 className="text-2xl font-bold text-cream">Salary Benchmarking</h1>
        <p className="text-cream-muted">
          Compare every role against live UK market data, spot retention risks
          early, and make data-backed salary decisions. Available on the Scale
          plan and above.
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

  const { data: employees } = await supabase
    .from("employees")
    .select("department, gross_salary")
    .eq("organisation_id", orgId);

  const emp = (employees ?? []) as Pick<Employee, "department" | "gross_salary">[];

  const deptMap = new Map<string, { total: number; count: number }>();
  for (const e of emp) {
    const dept = e.department ?? "Uncategorised";
    const existing = deptMap.get(dept) ?? { total: 0, count: 0 };
    deptMap.set(dept, { total: existing.total + e.gross_salary, count: existing.count + 1 });
  }

  const departments = Array.from(deptMap.entries()).map(([department, data]) => ({
    department,
    avg_salary: data.total / data.count,
    headcount: data.count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Salary Benchmarking</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          How your salaries compare to the UK market.
        </p>
      </div>

      <SalaryBenchmarking departments={departments} />
    </div>
  );
}
