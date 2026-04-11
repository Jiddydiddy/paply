import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import PayrollReportClient, {
  type PayrollReportEmployee,
  type PayrollReportChange,
} from "@/components/payroll/PayrollReportClient";
import { calculateEmployerNI } from "@/lib/utils";

export default async function PayrollReportPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  const [empRes, changesRes, orgRes] = await Promise.all([
    service
      .from("employees")
      .select(
        "id, first_name, last_name, gross_salary, department, status, employee_pension_pct, employer_pension_pct, salary_sacrifice_enabled"
      )
      .eq("organisation_id", orgId)
      .order("last_name"),
    service
      .from("payroll_changes")
      .select(
        "id, employee_id, change_type, effective_date, previous_value, new_value, notes, created_at, included_in_report_at, employees(first_name, last_name)"
      )
      .eq("organisation_id", orgId)
      .is("included_in_report_at", null)
      .order("effective_date", { ascending: false }),
    service
      .from("organisations")
      .select("name, pension_provider")
      .eq("id", orgId)
      .single(),
  ]);

  const employees: PayrollReportEmployee[] = (empRes.data ?? []).map((e) => {
    const grossAnnual = (e.gross_salary as number) ?? 0;
    const empPensionPct = (e.employee_pension_pct as number | null) ?? 0;
    const erPensionPct = (e.employer_pension_pct as number | null) ?? 0;
    const grossMonthly = grossAnnual / 12;
    const empPensionMonthly = (grossAnnual * empPensionPct) / 100 / 12;
    const erPensionMonthly = (grossAnnual * erPensionPct) / 100 / 12;
    const erNIMonthly = calculateEmployerNI(grossAnnual) / 12;
    return {
      id: e.id as string,
      name: `${e.first_name} ${e.last_name}`,
      department: (e.department as string | null) ?? null,
      status: (e.status as string | null) ?? "active",
      gross_monthly: Number(grossMonthly.toFixed(2)),
      employee_pension: Number(empPensionMonthly.toFixed(2)),
      employer_pension: Number(erPensionMonthly.toFixed(2)),
      employer_ni: Number(erNIMonthly.toFixed(2)),
      salary_sacrifice: (e.salary_sacrifice_enabled as boolean) ?? false,
    };
  });

  const changes: PayrollReportChange[] = (changesRes.data ?? []).map((c) => {
    const emp = (
      Array.isArray(c.employees) ? c.employees[0] : c.employees
    ) as { first_name: string; last_name: string } | null;
    return {
      id: c.id as string,
      employee_name: emp ? `${emp.first_name} ${emp.last_name}` : "Unknown",
      change_type: c.change_type as PayrollReportChange["change_type"],
      effective_date: c.effective_date as string,
      previous_value: c.previous_value as Record<string, unknown> | null,
      new_value: c.new_value as Record<string, unknown> | null,
      notes: (c.notes as string | null) ?? null,
    };
  });

  const activeEmployees = employees.filter((e) => e.status !== "inactive");

  const summary = {
    active_headcount: activeEmployees.length,
    total_monthly_gross: activeEmployees.reduce((s, e) => s + e.gross_monthly, 0),
    total_monthly_employer_ni: activeEmployees.reduce((s, e) => s + e.employer_ni, 0),
    total_monthly_employee_pension: activeEmployees.reduce((s, e) => s + e.employee_pension, 0),
    total_monthly_employer_pension: activeEmployees.reduce((s, e) => s + e.employer_pension, 0),
    pending_changes: changes.length,
  };

  return (
    <PayrollReportClient
      orgName={orgRes.data?.name ?? ""}
      pensionProvider={orgRes.data?.pension_provider ?? null}
      employees={activeEmployees}
      changes={changes}
      summary={summary}
    />
  );
}
