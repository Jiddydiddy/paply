import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkforceClient from "@/components/intelligence/WorkforceClient";

export default async function WorkforcePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const [employeesRes, snapshotsRes, orgRes] = await Promise.all([
    supabase
      .from("employees")
      .select("id, gross_salary")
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
  ]);

  const employees = employeesRes.data ?? [];
  const snapshots = snapshotsRes.data ?? [];
  const org = orgRes.data;

  const headcount = employees.length;
  const avgSalary = headcount > 0
    ? employees.reduce((s, e) => s + (e.gross_salary ?? 0), 0) / headcount
    : 35000;

  return (
    <WorkforceClient
      orgId={orgId}
      orgName={org?.name ?? "Your organisation"}
      headcount={headcount}
      avgSalary={avgSalary}
      industry={(org as { industry?: string })?.industry ?? "professional"}
      region={(org as { region?: string })?.region ?? "london"}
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
    />
  );
}
