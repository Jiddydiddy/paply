import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import PensionsClient, {
  type PensionsClientData,
  type PensionRow,
  type PensionScenario,
} from "@/components/employee/PensionsClient";
import {
  estimatedPot,
  pensionScenarios,
  calculateSalarySacrificeNISaving,
  ageFromDob,
} from "@/lib/pensionCalc";

export default async function EmployeePensionsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  let employeeId: string | undefined = user.app_metadata?.employee_id;
  if (!employeeId && user.email) {
    const { data: byEmail } = await service
      .from("employees")
      .select("id")
      .eq("organisation_id", orgId)
      .ilike("email", user.email)
      .maybeSingle();
    employeeId = byEmail?.id as string | undefined;
  }

  if (!employeeId) {
    return (
      <div className="px-4 pt-6">
        <h1 className="font-display text-3xl font-bold text-cream mb-2">Pensions</h1>
        <p className="text-sm text-cream-muted mb-6">
          You don&apos;t have an employee record yet — ask your HR admin to add you.
        </p>
      </div>
    );
  }

  const [empRes, orgRes, personalRes] = await Promise.all([
    service
      .from("employees")
      .select(
        "first_name, gross_salary, employee_pension_pct, employer_pension_pct, salary_sacrifice_enabled, pension_pot_value, pension_start_date, date_of_birth, start_date"
      )
      .eq("id", employeeId)
      .single(),
    service
      .from("organisations")
      .select("name, pension_provider")
      .eq("id", orgId)
      .single(),
    service
      .from("employee_pensions")
      .select(
        "id, provider_name, pension_type, account_reference, current_value, monthly_contribution, start_date, notes, updated_at"
      )
      .eq("employee_id", employeeId)
      .order("created_at", { ascending: false }),
  ]);

  const emp = empRes.data as {
    first_name: string;
    gross_salary: number;
    employee_pension_pct: number | null;
    employer_pension_pct: number | null;
    salary_sacrifice_enabled: boolean | null;
    pension_pot_value: number | null;
    pension_start_date: string | null;
    date_of_birth: string | null;
    start_date: string | null;
  } | null;

  const org = orgRes.data as {
    name: string;
    pension_provider: string | null;
  } | null;

  const grossAnnual = Number(emp?.gross_salary ?? 0);
  const empPct = Number(emp?.employee_pension_pct ?? 0);
  const erPct = Number(emp?.employer_pension_pct ?? 0);
  const monthlyEmployeeContrib = (grossAnnual * empPct) / 100 / 12;
  const monthlyEmployerContrib = (grossAnnual * erPct) / 100 / 12;
  const monthlyWorkplaceTotal = monthlyEmployeeContrib + monthlyEmployerContrib;

  // The workplace pension is synthesised from the employee record — we don't
  // know the current pot value (that lives with the pension provider), but
  // the employee can set it once and keep it updated by adding a "workplace"
  // type personal pension row or calling the valuation endpoint on it.
  const workplace: PensionRow = {
    id: "workplace",
    provider_name: org?.pension_provider ?? "Workplace pension",
    pension_type: "workplace",
    account_reference: null,
    current_value: null,
    monthly_contribution: Number(monthlyWorkplaceTotal.toFixed(2)),
    start_date: null,
    notes: `${empPct}% employee + ${erPct}% employer${emp?.salary_sacrifice_enabled ? " (salary sacrifice)" : ""}`,
    updated_at: null,
    read_only: true,
  };

  const personal: PensionRow[] = (personalRes.data ?? []).map((p) => ({
    id: p.id as string,
    provider_name: p.provider_name as string,
    pension_type: p.pension_type as PensionRow["pension_type"],
    account_reference: (p.account_reference as string | null) ?? null,
    current_value: p.current_value !== null ? Number(p.current_value) : null,
    monthly_contribution: Number(p.monthly_contribution ?? 0),
    start_date: (p.start_date as string | null) ?? null,
    notes: (p.notes as string | null) ?? null,
    updated_at: (p.updated_at as string | null) ?? null,
    read_only: false,
  }));

  const allPots = [workplace, ...personal];
  const totalValue = allPots.reduce((sum, p) => sum + (p.current_value ?? 0), 0);
  const totalMonthly = allPots.reduce(
    (sum, p) => sum + (p.monthly_contribution ?? 0),
    0
  );

  // ── Pension projections ──────────────────────────────────────
  const monthlySalary = grossAnnual / 12;
  const currentAge = ageFromDob(emp?.date_of_birth ?? null);
  const pensionStartDate =
    emp?.pension_start_date ?? emp?.start_date ?? null;

  // Use real pot value if entered, otherwise estimate from contributions
  const currentPotValue =
    emp?.pension_pot_value != null
      ? Number(emp.pension_pot_value)
      : pensionStartDate
      ? Number(
          estimatedPot(
            monthlySalary,
            empPct,
            erPct,
            pensionStartDate,
            0.02
          ).toFixed(2)
        )
      : 0;

  const scenarios: PensionScenario[] = pensionScenarios(
    currentPotValue,
    monthlySalary,
    empPct,
    erPct,
    currentAge ?? 30,
    67,
    0.02
  );

  const ssSaving =
    emp?.salary_sacrifice_enabled
      ? 0
      : calculateSalarySacrificeNISaving(monthlyEmployeeContrib);

  const data: PensionsClientData = {
    first_name: emp?.first_name ?? "",
    employee_id: employeeId,
    date_of_birth: emp?.date_of_birth ?? null,
    gross_annual: grossAnnual,
    employee_pct: empPct,
    employer_pct: erPct,
    workplace,
    personal,
    total_value: Number(totalValue.toFixed(2)),
    total_monthly: Number(totalMonthly.toFixed(2)),
    projection: {
      current_pot: currentPotValue,
      current_age: currentAge,
      retirement_age: 67,
      scenarios,
      ss_saving_monthly: Number(ssSaving.toFixed(2)),
      salary_sacrifice_active: !!emp?.salary_sacrifice_enabled,
      pot_is_estimated: emp?.pension_pot_value == null,
    },
  };

  return <PensionsClient data={data} />;
}
