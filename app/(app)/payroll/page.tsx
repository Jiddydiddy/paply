import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PayrollPageClient from "@/components/payroll/PayrollPageClient";
import type { Employee, CostSnapshot } from "@/types";

export default async function PayrollPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const [employeesRes, snapshotsRes, orgRes] = await Promise.all([
    supabase.from("employees").select("*").eq("organisation_id", orgId).order("last_name"),
    supabase.from("cost_snapshots").select("*").eq("organisation_id", orgId).order("snapshot_date", { ascending: false }),
    supabase.from("organisations").select("name").eq("id", orgId).single(),
  ]);

  const employees = (employeesRes.data ?? []) as Employee[];
  const snapshots = (snapshotsRes.data ?? []) as CostSnapshot[];
  const orgName = orgRes.data?.name ?? "Your organisation";

  return (
    <PayrollPageClient
      employees={employees}
      snapshots={snapshots}
      orgName={orgName}
    />
  );
}
