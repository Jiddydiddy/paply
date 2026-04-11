import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import ApprovalsClient from "@/components/approvals/ApprovalsClient";
import {
  checkPensionSalarySacrifice,
  checkEwaDeduction,
  type EmployeeWageContext,
} from "@/lib/minimumWage";

export default async function ApprovalsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  const [pensionRes, ewaRes] = await Promise.all([
    service
      .from("pension_requests")
      .select(
        "id, current_employee_pct, requested_employee_pct, monthly_ni_saving_if_ss, notes, created_at, employees(id, first_name, last_name, email, gross_salary, hours_per_week, date_of_birth, is_apprentice)"
      )
      .eq("organisation_id", orgId)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
    service
      .from("ewa_requests")
      .select(
        "id, amount_requested, transaction_fee, notes, created_at, employees(id, first_name, last_name, email, gross_salary, hours_per_week, date_of_birth, is_apprentice)"
      )
      .eq("organisation_id", orgId)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
  ]);

  const pensionRequests = (pensionRes.data ?? []).map((r) => {
    const emp = (
      Array.isArray(r.employees) ? r.employees[0] : r.employees
    ) as {
      id: string;
      first_name: string;
      last_name: string;
      email: string;
      gross_salary: number;
      hours_per_week: number | null;
      date_of_birth: string | null;
      is_apprentice: boolean | null;
    } | null;

    // Precompute NMW status if this request were approved as salary sacrifice
    let nmwWarning: { message: string; applicable_rate: number; effective_hourly: number } | null = null;
    if (emp) {
      const ctx: EmployeeWageContext = {
        gross_annual: Number(emp.gross_salary ?? 0),
        hours_per_week: Number(emp.hours_per_week ?? 37.5),
        date_of_birth: emp.date_of_birth ?? null,
        is_apprentice: !!emp.is_apprentice,
      };
      const check = checkPensionSalarySacrifice(
        ctx,
        Number(r.requested_employee_pct ?? 0)
      );
      if (!check.compliant) {
        nmwWarning = {
          message: check.message,
          applicable_rate: check.applicable_rate,
          effective_hourly: check.effective_hourly,
        };
      }
    }

    return {
      id: r.id as string,
      employee: emp
        ? {
            id: emp.id,
            name: `${emp.first_name} ${emp.last_name}`,
            email: emp.email,
            gross_salary: emp.gross_salary,
          }
        : null,
      current_pct: (r.current_employee_pct as number | null) ?? 0,
      requested_pct: (r.requested_employee_pct as number) ?? 0,
      ni_saving_if_ss: (r.monthly_ni_saving_if_ss as number | null) ?? 0,
      notes: (r.notes as string | null) ?? null,
      created_at: r.created_at as string,
      nmwWarning,
    };
  });

  const ewaRequests = (ewaRes.data ?? []).map((r) => {
    const emp = (
      Array.isArray(r.employees) ? r.employees[0] : r.employees
    ) as {
      id: string;
      first_name: string;
      last_name: string;
      email: string;
      gross_salary: number;
      hours_per_week: number | null;
      date_of_birth: string | null;
      is_apprentice: boolean | null;
    } | null;

    let nmwWarning: { message: string; applicable_rate: number; effective_hourly: number } | null = null;
    if (emp) {
      const ctx: EmployeeWageContext = {
        gross_annual: Number(emp.gross_salary ?? 0),
        hours_per_week: Number(emp.hours_per_week ?? 37.5),
        date_of_birth: emp.date_of_birth ?? null,
        is_apprentice: !!emp.is_apprentice,
      };
      const totalDeduction =
        Number(r.amount_requested ?? 0) + Number(r.transaction_fee ?? 0);
      const check = checkEwaDeduction(ctx, totalDeduction);
      if (!check.compliant) {
        nmwWarning = {
          message: check.message,
          applicable_rate: check.applicable_rate,
          effective_hourly: check.effective_hourly,
        };
      }
    }

    return {
      id: r.id as string,
      employee: emp
        ? {
            id: emp.id,
            name: `${emp.first_name} ${emp.last_name}`,
            email: emp.email,
          }
        : null,
      amount: (r.amount_requested as number) ?? 0,
      fee: (r.transaction_fee as number) ?? 0,
      notes: (r.notes as string | null) ?? null,
      created_at: r.created_at as string,
      nmwWarning,
    };
  });

  return (
    <ApprovalsClient
      pensionRequests={pensionRequests}
      ewaRequests={ewaRequests}
    />
  );
}
