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

  const [employeesRes, snapshotsRes, orgRes] = await Promise.all([
    supabase
      .from("employees")
      .select("id, gross_salary, department")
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
  ]);

  const employees = employeesRes.data ?? [];
  const snapshots = snapshotsRes.data ?? [];
  const org = orgRes.data;
  const orgName = org?.name ?? "Your organisation";

  return (
    <ReportsClient
      employees={employees}
      snapshots={snapshots}
      orgName={orgName}
      orgIndustry={(org as { industry?: string } | null)?.industry ?? "professional"}
      orgRegion={(org as { region?: string } | null)?.region ?? "london"}
    />
  );
}
