import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Recalculates and persists the financial health score for a given employee.
 *
 * Score components (0-80 total, mapped to 0-100 for display elsewhere):
 * - Pension contribution %        0-30
 * - Salary sacrifice enabled     0-20
 * - EWA usage last 90 days       0-30
 *
 * Returns the new score.
 *
 * Triggers an Olive nudge notification if the score drops below 50 and
 * the employee has used EWA 3+ times in the last 90 days.
 */
export async function updateFinancialHealthScore(
  employeeId: string,
  supabase: SupabaseClient
): Promise<number> {
  const { data: emp } = await supabase
    .from("employees")
    .select(
      "id, organisation_id, employee_pension_pct, salary_sacrifice_enabled"
    )
    .eq("id", employeeId)
    .single();

  if (!emp) return 0;

  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
  const { count: ewaCountRaw } = await supabase
    .from("ewa_requests")
    .select("id", { count: "exact", head: true })
    .eq("employee_id", employeeId)
    .eq("status", "paid")
    .gte("created_at", ninetyDaysAgo);

  const ewaCount = ewaCountRaw ?? 0;

  const pensionScore = calculatePensionScore(
    (emp.employee_pension_pct as number | null) ?? 0
  );
  const salaryScore = (emp.salary_sacrifice_enabled as boolean) ? 20 : 0;
  const ewaScore = calculateEWAScore(ewaCount);

  const totalScore = pensionScore + salaryScore + ewaScore;

  await supabase
    .from("employees")
    .update({
      financial_health_score: totalScore,
      financial_health_updated_at: new Date().toISOString(),
    })
    .eq("id", employeeId);

  if (totalScore < 50 && ewaCount >= 3) {
    await triggerOliveNudge(
      employeeId,
      emp.organisation_id as string,
      supabase
    );
  }

  return totalScore;
}

export function calculatePensionScore(pct: number): number {
  if (!pct || pct === 0) return 0;
  if (pct >= 8) return 30;
  if (pct >= 6) return 22;
  if (pct >= 4) return 15;
  return 8;
}

export function calculateEWAScore(count: number): number {
  if (count === 0) return 30;
  if (count <= 2) return 20;
  if (count <= 4) return 10;
  return 0;
}

async function triggerOliveNudge(
  employeeId: string,
  organisationId: string,
  supabase: SupabaseClient
) {
  // Don't spam: only one unread Olive nudge per employee at a time.
  const { count: existing } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("employee_id", employeeId)
    .eq("type", "olive_nudge")
    .is("read_at", null);

  if ((existing ?? 0) > 0) return;

  const { data: emp } = await supabase
    .from("employees")
    .select("auth_user_id, first_name")
    .eq("id", employeeId)
    .single();

  await supabase.from("notifications").insert({
    organisation_id: organisationId,
    user_id: (emp?.auth_user_id as string | null) ?? null,
    employee_id: employeeId,
    type: "olive_nudge",
    title: "A quick check-in from Olive",
    body: `Hey ${emp?.first_name ?? "there"} — I've noticed you've been using Earned Wage Access a lot recently. Want to talk about what's going on or explore some free resources?`,
    url: "/employee/wellbeing",
  });
}
