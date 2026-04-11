import type { SupabaseClient } from "@supabase/supabase-js";
import { updateFinancialHealthScore } from "@/lib/financialHealth";
import { getNextPayrollDate, toIsoDate } from "@/lib/payrollDates";
import {
  sendPensionApprovalEmail,
  sendEWAApprovalEmail,
} from "@/lib/resend";
import { generatePensionProviderReport } from "@/lib/pensionProviderReport";
import {
  checkPensionSalarySacrifice,
  checkEwaDeduction,
  type NmwCheckResult,
  type EmployeeWageContext,
} from "@/lib/minimumWage";

export type PensionApprovalType = "salary_sacrifice" | "standard";

interface ApprovalResult {
  success: true;
}
interface ApprovalError {
  success: false;
  error: string;
  code?: "below_nmw";
  nmw?: NmwCheckResult;
}

interface PensionApprovalOptions {
  override?: boolean;
}

// ─────────────────────────────────────────────────────────────
// Pension request approval
// ─────────────────────────────────────────────────────────────

export async function approvePensionRequest(
  requestId: string,
  approvedBy: string,
  approvalType: PensionApprovalType,
  effectiveDate: Date,
  supabase: SupabaseClient,
  options: PensionApprovalOptions = {}
): Promise<ApprovalResult | ApprovalError> {
  // 1. Fetch the pension request with joined employee + org
  const { data: request, error: fetchErr } = await supabase
    .from("pension_requests")
    .select(
      "*, employees(id, first_name, last_name, email, auth_user_id, employer_pension_pct, gross_salary, hours_per_week, date_of_birth, is_apprentice), organisations(id, name, pension_provider)"
    )
    .eq("id", requestId)
    .single();

  if (fetchErr || !request) {
    return { success: false, error: "Pension request not found." };
  }
  if (request.status !== "pending") {
    return { success: false, error: `Request already ${request.status}.` };
  }

  const useSS = approvalType === "salary_sacrifice";

  // NMW check — salary sacrifice at the requested % must not take notional
  // pay below the applicable minimum wage. Admin can override with explicit
  // acknowledgement.
  if (useSS && !options.override) {
    const emp = request.employees as
      | {
          gross_salary: number;
          hours_per_week: number | null;
          date_of_birth: string | null;
          is_apprentice: boolean | null;
        }
      | null;

    if (emp) {
      const ctx: EmployeeWageContext = {
        gross_annual: Number(emp.gross_salary ?? 0),
        hours_per_week: Number(emp.hours_per_week ?? 37.5),
        date_of_birth: emp.date_of_birth ?? null,
        is_apprentice: !!emp.is_apprentice,
      };
      const check = checkPensionSalarySacrifice(
        ctx,
        Number(request.requested_employee_pct)
      );
      if (!check.compliant) {
        return {
          success: false,
          error: check.message,
          code: "below_nmw",
          nmw: check,
        };
      }
    }
  }
  const newStatus = useSS ? "approved_ss" : "approved_no_ss";
  const effectiveIso = toIsoDate(effectiveDate);
  const niSaving = useSS
    ? ((request.monthly_ni_saving_if_ss as number | null) ?? 0)
    : 0;

  // 2. Update pension_requests row
  await supabase
    .from("pension_requests")
    .update({
      status: newStatus,
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
      effective_from_date: effectiveIso,
    })
    .eq("id", requestId);

  // 3. Sync employee record
  await supabase
    .from("employees")
    .update({
      employee_pension_pct: request.requested_employee_pct,
      salary_sacrifice_enabled: useSS,
    })
    .eq("id", request.employee_id);

  // 4. Log payroll change — this is what the payroll report reads
  await supabase.from("payroll_changes").insert({
    organisation_id: request.organisation_id,
    employee_id: request.employee_id,
    change_type: "pension_change",
    effective_date: effectiveIso,
    previous_value: {
      employee_pension_pct: request.current_employee_pct,
      employer_pension_pct: request.current_employer_pct,
      salary_sacrifice: false,
    },
    new_value: {
      employee_pension_pct: request.requested_employee_pct,
      employer_pension_pct: request.current_employer_pct,
      salary_sacrifice: useSS,
      monthly_ni_saving: niSaving,
    },
    notes:
      `Pension increase approved ${useSS ? "via salary sacrifice" : "standard"}. ` +
      `NI saving: £${niSaving}/month`,
    created_by: approvedBy,
  });

  // 5. Recalculate financial health (pension change may bump the score)
  await updateFinancialHealthScore(request.employee_id, supabase);

  // 6. Generate (or append to) the pension provider report for this period
  await generatePensionProviderReport(
    request.organisation_id,
    [requestId],
    effectiveDate,
    supabase
  );

  // 7. Notify the employee — best effort
  try {
    const emp = request.employees as {
      email: string;
      first_name: string;
    } | null;
    if (emp?.email) {
      await sendPensionApprovalEmail(
        emp.email,
        emp.first_name,
        request.requested_employee_pct as number,
        useSS,
        effectiveIso
      );
    }
  } catch (err) {
    console.warn("[approvePensionRequest] email failed:", err);
  }

  // 8. In-app notification
  const emp = request.employees as {
    auth_user_id: string | null;
    first_name: string;
  } | null;
  await supabase.from("notifications").insert({
    organisation_id: request.organisation_id,
    user_id: emp?.auth_user_id ?? null,
    employee_id: request.employee_id,
    type: "pension_approved",
    title: "Your pension change is approved",
    body: `Your new contribution of ${request.requested_employee_pct}% takes effect from ${effectiveIso}.`,
    url: "/employee/pay",
  });

  return { success: true };
}

// ─────────────────────────────────────────────────────────────
// EWA request approval
// ─────────────────────────────────────────────────────────────

export async function approveEWARequest(
  requestId: string,
  approvedBy: string,
  supabase: SupabaseClient,
  options: PensionApprovalOptions = {}
): Promise<ApprovalResult | ApprovalError> {
  const { data: request, error: fetchErr } = await supabase
    .from("ewa_requests")
    .select(
      "*, employees(id, first_name, last_name, email, auth_user_id, gross_salary, hours_per_week, date_of_birth, is_apprentice), organisations(id, name, payday)"
    )
    .eq("id", requestId)
    .single();

  if (fetchErr || !request) {
    return { success: false, error: "EWA request not found." };
  }
  if (request.status !== "pending") {
    return { success: false, error: `Request already ${request.status}.` };
  }

  // NMW take-home warning — strictly speaking EWA is an advance and doesn't
  // breach NMW, but we refuse to approve a withdrawal that would push the
  // period's effective take-home below the floor unless the admin overrides.
  if (!options.override) {
    const emp = request.employees as
      | {
          gross_salary: number;
          hours_per_week: number | null;
          date_of_birth: string | null;
          is_apprentice: boolean | null;
        }
      | null;
    if (emp) {
      const ctx: EmployeeWageContext = {
        gross_annual: Number(emp.gross_salary ?? 0),
        hours_per_week: Number(emp.hours_per_week ?? 37.5),
        date_of_birth: emp.date_of_birth ?? null,
        is_apprentice: !!emp.is_apprentice,
      };
      const totalDeduction =
        Number(request.amount_requested ?? 0) +
        Number(request.transaction_fee ?? 0);
      const check = checkEwaDeduction(ctx, totalDeduction);
      if (!check.compliant) {
        return {
          success: false,
          error: check.message,
          code: "below_nmw",
          nmw: check,
        };
      }
    }
  }

  const org = request.organisations as { payday: number | null; name: string } | null;
  const nextPayDate = getNextPayrollDate(org?.payday);
  const nextPayIso = toIsoDate(nextPayDate);

  const amount = (request.amount_requested as number) ?? 0;
  const fee = (request.transaction_fee as number) ?? 0;

  // 1. Mark approved and set the payroll period this deduction hits
  await supabase
    .from("ewa_requests")
    .update({
      status: "approved",
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
      payroll_period: nextPayIso,
    })
    .eq("id", requestId);

  // 2. Log payroll change — drives the payroll report's EWA section
  await supabase.from("payroll_changes").insert({
    organisation_id: request.organisation_id,
    employee_id: request.employee_id,
    change_type: "ewa_deduction",
    effective_date: nextPayIso,
    previous_value: { ewa_balance: 0 },
    new_value: {
      ewa_amount: amount,
      ewa_fee: fee,
      total_deduction: amount + fee,
      ewa_request_id: requestId,
    },
    notes:
      `EWA withdrawal of £${amount} + £${fee} fee. ` +
      `Deduct from ${nextPayIso} payslip.`,
    created_by: approvedBy,
  });

  // 3. In production this is where the bank transfer fires. For now we
  // mark paid synchronously so the flow is traceable end-to-end.
  await supabase
    .from("ewa_requests")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", requestId);

  // 4. Email
  try {
    const emp = request.employees as {
      email: string;
      first_name: string;
    } | null;
    if (emp?.email) {
      await sendEWAApprovalEmail(emp.email, emp.first_name, amount, nextPayIso);
    }
  } catch (err) {
    console.warn("[approveEWARequest] email failed:", err);
  }

  // 5. In-app notification
  const emp = request.employees as {
    auth_user_id: string | null;
  } | null;
  await supabase.from("notifications").insert({
    organisation_id: request.organisation_id,
    user_id: emp?.auth_user_id ?? null,
    employee_id: request.employee_id,
    type: "ewa_approved",
    title: "Your wage access request is approved",
    body: `£${amount.toFixed(2)} is on its way. Deducted from your ${nextPayIso} payslip.`,
    url: "/employee/pay",
  });

  // 6. Recalculate financial health — frequent EWA use should lower the score
  await updateFinancialHealthScore(request.employee_id, supabase);

  return { success: true };
}
