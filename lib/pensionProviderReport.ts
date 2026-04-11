import type { SupabaseClient } from "@supabase/supabase-js";
import { toIsoDate } from "@/lib/payrollDates";

// ─────────────────────────────────────────────────────────────
// Types shared between the library and the UI
// ─────────────────────────────────────────────────────────────

export interface PensionReportChangeRow {
  employee_full_name: string;
  employee_ni_number: string | null;
  previous_employee_pct: number | null;
  new_employee_pct: number;
  previous_employer_pct: number | null;
  new_employer_pct: number | null;
  salary_sacrifice: boolean;
  effective_date: string;
  reason: "Employee request" | "New starter" | "Employer change";
}

export interface PensionReportHeader {
  employer_name: string;
  employer_pension_reference: string | null;
  pension_provider: string | null;
  report_period: string; // YYYY-MM-DD
  report_type: "Contribution Changes";
  generated_by: "Paply (paply.io)";
  generated_at: string; // ISO
}

export interface PensionReportSummary {
  total_employees: number;
  total_new_monthly_employee_contributions: number;
  total_new_monthly_employer_contributions: number;
  total_monthly_change: number;
}

export interface PensionReportPayload {
  header: PensionReportHeader;
  rows: PensionReportChangeRow[];
  summary: PensionReportSummary;
}

// ─────────────────────────────────────────────────────────────
// Report builder
// ─────────────────────────────────────────────────────────────

/**
 * Builds a pension provider report payload for a given set of pension
 * request IDs and persists it to the `pension_provider_reports` table.
 *
 * Called by the approval service on each approval so there's always an
 * up-to-date unsubmitted report for the current period. The UI can
 * also call it directly to regenerate for a different period.
 */
export async function generatePensionProviderReport(
  organisationId: string,
  pensionRequestIds: string[],
  reportPeriod: Date,
  supabase: SupabaseClient
): Promise<{ reportId: string; payload: PensionReportPayload } | null> {
  if (pensionRequestIds.length === 0) return null;

  const { data: org } = await supabase
    .from("organisations")
    .select("name, pension_provider, pension_provider_ref")
    .eq("id", organisationId)
    .single();

  const { data: requests } = await supabase
    .from("pension_requests")
    .select(
      "id, current_employee_pct, current_employer_pct, requested_employee_pct, status, effective_from_date, employees(first_name, last_name, ni_number, gross_salary, employer_pension_pct)"
    )
    .in("id", pensionRequestIds)
    .eq("organisation_id", organisationId);

  const rows: PensionReportChangeRow[] = (requests ?? []).map((r) => {
    const emp = (
      Array.isArray(r.employees) ? r.employees[0] : r.employees
    ) as {
      first_name: string;
      last_name: string;
      ni_number: string | null;
      gross_salary: number;
      employer_pension_pct: number | null;
    } | null;
    return {
      employee_full_name: emp
        ? `${emp.first_name} ${emp.last_name}`
        : "Unknown",
      employee_ni_number: emp?.ni_number ?? null,
      previous_employee_pct: (r.current_employee_pct as number | null) ?? null,
      new_employee_pct: (r.requested_employee_pct as number) ?? 0,
      previous_employer_pct: (r.current_employer_pct as number | null) ?? null,
      new_employer_pct: (emp?.employer_pension_pct as number | null) ?? null,
      salary_sacrifice: r.status === "approved_ss",
      effective_date:
        (r.effective_from_date as string | null) ?? toIsoDate(reportPeriod),
      reason: "Employee request",
    };
  });

  // Look up employees again purely for salary totals
  const empIds = (requests ?? []).map((r) => r.id);
  let totalEmployee = 0;
  let totalEmployer = 0;
  if (empIds.length > 0) {
    const { data: fullRequests } = await supabase
      .from("pension_requests")
      .select(
        "requested_employee_pct, current_employer_pct, employees(gross_salary, employer_pension_pct)"
      )
      .in("id", empIds);
    for (const r of fullRequests ?? []) {
      const emp = (
        Array.isArray(r.employees) ? r.employees[0] : r.employees
      ) as { gross_salary: number; employer_pension_pct: number | null } | null;
      const salary = emp?.gross_salary ?? 0;
      const empPct = (r.requested_employee_pct as number) ?? 0;
      const erPct =
        (emp?.employer_pension_pct as number | null) ??
        (r.current_employer_pct as number | null) ??
        0;
      totalEmployee += ((salary * empPct) / 100) / 12;
      totalEmployer += ((salary * erPct) / 100) / 12;
    }
  }

  const payload: PensionReportPayload = {
    header: {
      employer_name: (org?.name as string) ?? "",
      employer_pension_reference:
        (org?.pension_provider_ref as string | null) ?? null,
      pension_provider: (org?.pension_provider as string | null) ?? null,
      report_period: toIsoDate(reportPeriod),
      report_type: "Contribution Changes",
      generated_by: "Paply (paply.io)",
      generated_at: new Date().toISOString(),
    },
    rows,
    summary: {
      total_employees: rows.length,
      total_new_monthly_employee_contributions: Number(totalEmployee.toFixed(2)),
      total_new_monthly_employer_contributions: Number(totalEmployer.toFixed(2)),
      total_monthly_change: Number((totalEmployee + totalEmployer).toFixed(2)),
    },
  };

  const { data: inserted } = await supabase
    .from("pension_provider_reports")
    .insert({
      organisation_id: organisationId,
      pension_provider: payload.header.pension_provider,
      report_period: payload.header.report_period,
      report_type: "contribution_changes",
      employee_count: rows.length,
      report_data: payload,
    })
    .select("id")
    .single();

  return { reportId: (inserted?.id as string) ?? "", payload };
}

// ─────────────────────────────────────────────────────────────
// CSV export — works without any PDF dependency
// ─────────────────────────────────────────────────────────────

export function renderPensionReportCsv(payload: PensionReportPayload): string {
  const escape = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };

  const lines: string[] = [];
  lines.push(`Pension Provider Report`);
  lines.push(`Employer,${escape(payload.header.employer_name)}`);
  lines.push(
    `Employer pension reference,${escape(payload.header.employer_pension_reference)}`
  );
  lines.push(`Provider,${escape(payload.header.pension_provider)}`);
  lines.push(`Report period,${escape(payload.header.report_period)}`);
  lines.push(`Report type,${escape(payload.header.report_type)}`);
  lines.push(`Generated by,${escape(payload.header.generated_by)}`);
  lines.push(`Generated at,${escape(payload.header.generated_at)}`);
  lines.push("");
  lines.push(
    "Employee,NI number,Previous employee %,New employee %,Previous employer %,New employer %,Salary sacrifice,Effective date,Reason"
  );
  for (const r of payload.rows) {
    lines.push(
      [
        escape(r.employee_full_name),
        escape(r.employee_ni_number),
        escape(r.previous_employee_pct),
        escape(r.new_employee_pct),
        escape(r.previous_employer_pct),
        escape(r.new_employer_pct),
        r.salary_sacrifice ? "Yes" : "No",
        escape(r.effective_date),
        escape(r.reason),
      ].join(",")
    );
  }
  lines.push("");
  lines.push(`Total employees affected,${payload.summary.total_employees}`);
  lines.push(
    `Total new monthly employee contributions,£${payload.summary.total_new_monthly_employee_contributions.toFixed(2)}`
  );
  lines.push(
    `Total new monthly employer contributions,£${payload.summary.total_new_monthly_employer_contributions.toFixed(2)}`
  );
  lines.push(
    `Total monthly change,£${payload.summary.total_monthly_change.toFixed(2)}`
  );
  lines.push("");
  lines.push(`Declaration`);
  lines.push(
    `"I confirm the above changes are accurate and authorised."`
  );
  lines.push(`Employer name,`);
  lines.push(`Date,`);
  return lines.join("\n");
}
