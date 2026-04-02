import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { calculateTotalPeopleCost } from "@/lib/utils";
import EmployeesClient from "@/components/employees/EmployeesClient";
import type { Employee } from "@/types";

export default async function EmployeesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { data: employees } = await supabase
    .from("employees")
    .select("*")
    .eq("organisation_id", orgId)
    .order("last_name");

  const emp = (employees ?? []) as Employee[];

  const totalAnnualCost = emp.reduce(
    (s, e) => s + calculateTotalPeopleCost(e.gross_salary),
    0
  );

  return (
    <EmployeesClient
      employees={emp}
      orgId={orgId}
      totalAnnualCost={totalAnnualCost}
    />
  );
}
