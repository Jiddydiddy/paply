import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { calculateTotalPeopleCost } from "@/lib/utils";
import EmployeesClient from "@/components/employees/EmployeesClient";
import { PLAN_SEAT_LIMITS } from "@/types";
import type { PlanTier } from "@/types";

export default async function EmployeesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const [employeesRes, orgRes] = await Promise.all([
    supabase
      .from("employees")
      .select(
        "id, first_name, last_name, email, department, employment_type, gross_salary, start_date, pension_eligible, salary_sacrifice_eligible, job_title, status, end_date, departure_reason, invite_status"
      )
      .eq("organisation_id", orgId)
      .order("last_name"),
    supabase
      .from("organisations")
      .select("industry, region, plan_tier")
      .eq("id", orgId)
      .single(),
  ]);

  const employees = employeesRes.data ?? [];
  const org = orgRes.data;
  const planTier = ((org as { plan_tier?: string } | null)?.plan_tier ?? "starter") as PlanTier;
  const seatLimit = PLAN_SEAT_LIMITS[planTier];

  const totalAnnualCost = employees.reduce(
    (s, e) => s + calculateTotalPeopleCost(e.gross_salary ?? 0),
    0
  );

  return (
    <EmployeesClient
      employees={employees.map((e) => ({
        id: e.id as string,
        first_name: e.first_name as string,
        last_name: e.last_name as string,
        email: e.email as string,
        department: e.department as string | null,
        employment_type: e.employment_type as string,
        gross_salary: e.gross_salary as number,
        start_date: e.start_date as string,
        pension_eligible: e.pension_eligible as boolean,
        salary_sacrifice_eligible: e.salary_sacrifice_eligible as boolean,
        job_title: e.job_title as string | null | undefined,
        status: e.status as string | null | undefined,
        invite_status: e.invite_status as "not_invited" | "invited" | "active" | undefined,
      }))}
      orgId={orgId}
      orgIndustry={(org as { industry?: string } | null)?.industry ?? "professional"}
      orgRegion={(org as { region?: string } | null)?.region ?? "london"}
      totalAnnualCost={totalAnnualCost}
      planTier={planTier}
      seatLimit={seatLimit}
    />
  );
}
