import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ReportsClient from "@/components/reports/ReportsClient";

export default async function ReportsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const ninetyDaysAgoStr = ninetyDaysAgo.toISOString().slice(0, 10);

  const [employeesRes, snapshotsRes, orgRes, lifecycleRes] = await Promise.all([
    supabase
      .from("employees")
      .select("id, gross_salary, department, start_date, status")
      .eq("organisation_id", orgId),
    supabase
      .from("cost_snapshots")
      .select("snapshot_date, total_payroll_cost, total_people_cost, headcount, ni_saving_estimate, turnover_cost_estimate, happiness_score")
      .eq("organisation_id", orgId)
      .order("snapshot_date", { ascending: true })
      .limit(12),
    supabase
      .from("organisations")
      .select("name, industry, region")
      .eq("id", orgId)
      .single(),
    supabase
      .from("employee_lifecycle_events")
      .select("id, employee_id, event_type, event_date, departure_reason, department, gross_salary, notes, employees(first_name, last_name)")
      .eq("organisation_id", orgId)
      .order("event_date", { ascending: false })
      .limit(500),
  ]);

  const employees = employeesRes.data ?? [];
  const snapshots = snapshotsRes.data ?? [];
  const org = orgRes.data;
  const lifecycleRaw = lifecycleRes.data ?? [];

  const orgName = org?.name ?? "Your organisation";

  return (
    <ReportsClient
      employees={employees.map((e) => ({
        id: e.id as string,
        gross_salary: e.gross_salary as number,
        department: e.department as string | null,
        start_date: (e as { start_date?: string }).start_date ?? "",
        status: (e as { status?: string }).status ?? "active",
      }))}
      snapshots={snapshots.map((s) => ({
        snapshot_date: s.snapshot_date as string,
        total_payroll_cost: s.total_payroll_cost as number,
        total_people_cost: s.total_people_cost as number,
        headcount: s.headcount as number,
        ni_saving_estimate: (s as { ni_saving_estimate?: number }).ni_saving_estimate ?? null,
        turnover_cost_estimate: (s as { turnover_cost_estimate?: number }).turnover_cost_estimate ?? null,
        happiness_score: (s as { happiness_score?: number }).happiness_score ?? null,
      }))}
      orgName={orgName}
      orgIndustry={(org as { industry?: string } | null)?.industry ?? "professional"}
      orgRegion={(org as { region?: string } | null)?.region ?? "london"}
      lifecycleEvents={lifecycleRaw.map((e) => {
        const empData = e.employees as { first_name?: string; last_name?: string } | null;
        return {
          id: e.id as string,
          employee_id: e.employee_id as string,
          event_type: e.event_type as string,
          event_date: e.event_date as string,
          departure_reason: e.departure_reason as string | null,
          department: e.department as string | null,
          gross_salary: e.gross_salary as number | null,
          notes: (e as { notes?: string }).notes ?? null,
          employeeFirstName: empData?.first_name ?? null,
          employeeLastName: empData?.last_name ?? null,
        };
      })}
    />
  );
}
