import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkforceClient from "@/components/intelligence/WorkforceClient";

export default async function WorkforcePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const [employeesRes, snapshotsRes, orgRes, lifecycleRes, benchmarkRes] = await Promise.all([
    supabase
      .from("employees")
      .select("id, gross_salary, department, start_date, status")
      .eq("organisation_id", orgId),
    supabase
      .from("cost_snapshots")
      .select("id, snapshot_date, headcount, avg_salary, total_people_cost, employer_ni_cost, turnover_cost_estimate, ni_saving_estimate, happiness_score, notes")
      .eq("organisation_id", orgId)
      .order("snapshot_date", { ascending: false })
      .limit(24),
    supabase
      .from("organisations")
      .select("name, industry, region")
      .eq("id", orgId)
      .single(),
    supabase
      .from("employee_lifecycle_events")
      .select("id, employee_id, event_type, event_date, departure_reason, department, gross_salary, previous_value, new_value, notes")
      .eq("organisation_id", orgId)
      .order("event_date", { ascending: false })
      .limit(500),
    supabase
      .from("benchmark_contributions")
      .select("industry, region, headcount_band, avg_salary, turnover_rate, avg_tenure_months, voluntary_turnover_rate, happiness_score, ni_saving_per_employee, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const employees = employeesRes.data ?? [];
  const snapshots = snapshotsRes.data ?? [];
  const org = orgRes.data;
  const lifecycleEvents = lifecycleRes.data ?? [];
  const benchmarkContributions = benchmarkRes.data ?? [];

  const activeEmployees = employees.filter((e) => !e.status || (e.status as string) === "active");
  const headcount = activeEmployees.length;
  const avgSalary = headcount > 0
    ? activeEmployees.reduce((s, e) => s + (e.gross_salary ?? 0), 0) / headcount
    : 35000;

  const industry = (org as { industry?: string })?.industry ?? "professional";
  const region = (org as { region?: string })?.region ?? "london";

  return (
    <WorkforceClient
      orgId={orgId}
      orgName={org?.name ?? "Your organisation"}
      headcount={headcount}
      avgSalary={avgSalary}
      industry={industry}
      region={region}
      snapshots={snapshots.map((s) => ({
        id: s.id as string,
        snapshot_date: s.snapshot_date as string,
        headcount: s.headcount as number | null,
        avg_salary: (s as { avg_salary?: number }).avg_salary ?? null,
        total_people_cost: s.total_people_cost as number | null,
        employer_ni_cost: (s as { employer_ni_cost?: number }).employer_ni_cost ?? null,
        turnover_cost_estimate: (s as { turnover_cost_estimate?: number }).turnover_cost_estimate ?? null,
        ni_saving_estimate: (s as { ni_saving_estimate?: number }).ni_saving_estimate ?? null,
        happiness_score: (s as { happiness_score?: number }).happiness_score ?? null,
        notes: (s as { notes?: string }).notes ?? null,
      }))}
      lifecycleEvents={lifecycleEvents.map((e) => ({
        id: e.id as string,
        employee_id: e.employee_id as string,
        event_type: e.event_type as string,
        event_date: e.event_date as string,
        departure_reason: e.departure_reason as string | null,
        department: e.department as string | null,
        gross_salary: e.gross_salary as number | null,
        notes: (e as { notes?: string }).notes ?? null,
      }))}
      activeEmployeesForMetrics={employees.map((e) => ({
        id: e.id as string,
        department: e.department as string | null,
        start_date: e.start_date as string,
        gross_salary: e.gross_salary as number,
        status: (e.status as string | null) ?? "active",
      }))}
      benchmarkContributions={benchmarkContributions.map((c) => ({
        industry: c.industry as string,
        region: c.region as string,
        headcount_band: c.headcount_band as import("@/lib/benchmarkUtils").HeadcountBand | null,
        avg_salary: c.avg_salary as number | null,
        turnover_rate: c.turnover_rate as number | null,
        avg_tenure_months: c.avg_tenure_months as number | null,
        voluntary_turnover_rate: c.voluntary_turnover_rate as number | null,
        happiness_score: c.happiness_score as number | null,
        ni_saving_per_employee: c.ni_saving_per_employee as number | null,
        created_at: c.created_at as string,
      }))}
    />
  );
}
