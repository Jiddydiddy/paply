import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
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
      .select("snapshot_date, total_payroll_cost, total_people_cost, headcount")
      .eq("organisation_id", orgId)
      .order("snapshot_date", { ascending: true })
      .limit(6),
    supabase
      .from("organisations")
      .select("name")
      .eq("id", orgId)
      .single(),
  ]);

  const employees = employeesRes.data ?? [];
  const snapshots = snapshotsRes.data ?? [];
  const orgName = orgRes.data?.name ?? "Your organisation";

  return (
    <ReportsClient
      employees={employees}
      snapshots={snapshots}
      orgName={orgName}
    />
  );
}
