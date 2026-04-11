import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import PayClient, {
  type PayClientData,
  type PayClientRequest,
  type PayClientNotification,
} from "@/components/employee/PayClient";
import {
  calculatePensionScore,
  calculateEWAScore,
} from "@/lib/financialHealth";

export default async function PayPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  // Find this user's employee record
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

  // If the user has no employee record in this org (e.g. an admin who isn't
  // on their own payroll), render a helpful empty state instead of bouncing
  // them to /choose.
  if (!employeeId) {
    const { data: org } = await service
      .from("organisations")
      .select("name")
      .eq("id", orgId)
      .single();
    return (
      <div className="px-4 pt-6">
        <h1 className="font-display text-3xl font-bold text-cream mb-2">Pay</h1>
        <p className="text-sm text-cream-muted mb-6">
          You don&apos;t have an employee record in{" "}
          <strong className="text-cream">{org?.name ?? "this organisation"}</strong>{" "}
          yet.
        </p>
        <div className="bg-surface rounded-2xl border border-white/5 p-5 space-y-3">
          <p className="text-sm text-cream">
            Ask your HR admin to add you on the Employees page, or switch back
            to the employer view to manage the account.
          </p>
          <a
            href="/choose"
            className="inline-flex items-center gap-2 text-sm font-semibold text-coral hover:underline"
          >
            ← Back to portal picker
          </a>
        </div>
      </div>
    );
  }

  const [empRes, orgRes, ewaModuleRes, pensionReqRes, ewaReqRes, notificationsRes] =
    await Promise.all([
      service
        .from("employees")
        .select(
          "id, first_name, last_name, email, gross_salary, employee_pension_pct, employer_pension_pct, salary_sacrifice_enabled, financial_health_score, hours_per_week"
        )
        .eq("id", employeeId)
        .single(),
      service
        .from("organisations")
        .select("name, payday, ewa_enabled")
        .eq("id", orgId)
        .single(),
      service
        .from("organisation_modules")
        .select("id, modules!inner(name)")
        .eq("organisation_id", orgId)
        .eq("modules.name", "Earned Wage Access")
        .maybeSingle(),
      service
        .from("pension_requests")
        .select(
          "id, current_employee_pct, requested_employee_pct, status, effective_from_date, approved_at, created_at"
        )
        .eq("employee_id", employeeId)
        .order("created_at", { ascending: false })
        .limit(10),
      service
        .from("ewa_requests")
        .select(
          "id, amount_requested, transaction_fee, status, payroll_period, paid_at, created_at"
        )
        .eq("employee_id", employeeId)
        .order("created_at", { ascending: false })
        .limit(10),
      service
        .from("notifications")
        .select("id, type, title, body, url, read_at, created_at")
        .eq("employee_id", employeeId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

  const emp = empRes.data as {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    gross_salary: number;
    employee_pension_pct: number | null;
    employer_pension_pct: number | null;
    salary_sacrifice_enabled: boolean | null;
    financial_health_score: number | null;
    hours_per_week: number | null;
  } | null;

  if (!emp) redirect("/login");

  const org = orgRes.data as {
    name: string;
    payday: number | null;
    ewa_enabled: boolean | null;
  } | null;

  const grossAnnual = Number(emp.gross_salary ?? 0);
  const monthlyGross = grossAnnual / 12;
  const empPensionPct = Number(emp.employee_pension_pct ?? 0);
  const erPensionPct = Number(emp.employer_pension_pct ?? 0);
  const salarySacrifice = !!emp.salary_sacrifice_enabled;

  // ── Next pay date (org payday, clamped to month length) ───────────────
  const now = new Date();
  const rawPayday = org?.payday ?? 28;
  const safePayday = Math.max(1, Math.min(31, rawPayday));
  const thisMonthPayday = new Date(
    now.getFullYear(),
    now.getMonth(),
    safePayday
  );
  // If payday rolls to next month (e.g. Feb 30), clamp to last day of this month
  if (thisMonthPayday.getMonth() !== now.getMonth()) {
    thisMonthPayday.setDate(0);
  }
  const nextPayDate =
    now <= thisMonthPayday
      ? thisMonthPayday
      : (() => {
          const n = new Date(now.getFullYear(), now.getMonth() + 1, safePayday);
          if (n.getMonth() !== (now.getMonth() + 1) % 12) n.setDate(0);
          return n;
        })();

  // ── EWA available balance ─────────────────────────────────────────────
  // Earned so far this month = (today / days_in_month) × monthly_gross
  // Available to withdraw = 50% of earned_so_far − already-drawn this month.
  const today = now.getDate();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const earnedSoFar = (today / daysInMonth) * monthlyGross;

  const thisMonthPaidEwa = (ewaReqRes.data ?? [])
    .filter((r) => {
      if (r.status !== "paid" || !r.paid_at) return false;
      const paid = new Date(r.paid_at as string);
      return (
        paid.getFullYear() === now.getFullYear() &&
        paid.getMonth() === now.getMonth()
      );
    })
    .reduce(
      (sum, r) =>
        sum + Number(r.amount_requested ?? 0) + Number(r.transaction_fee ?? 0),
      0
    );

  const maxDrawdown = Math.max(0, earnedSoFar * 0.5 - thisMonthPaidEwa);

  // ── 90-day EWA count for financial health breakdown ───────────────────
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const ewa90dayCount = (ewaReqRes.data ?? []).filter((r) => {
    if (r.status !== "paid") return false;
    return new Date(r.created_at as string) >= ninetyDaysAgo;
  }).length;

  // ── Derive score breakdown ────────────────────────────────────────────
  const pensionScore = calculatePensionScore(empPensionPct);
  const ssScore = salarySacrifice ? 20 : 0;
  const ewaScore = calculateEWAScore(ewa90dayCount);
  const totalScore =
    (emp.financial_health_score as number | null) ??
    pensionScore + ssScore + ewaScore;

  // ── Request history ───────────────────────────────────────────────────
  const pensionRequests: PayClientRequest[] = (pensionReqRes.data ?? []).map(
    (r) => ({
      id: r.id as string,
      type: "pension",
      status: r.status as string,
      primary_amount: `${r.requested_employee_pct}%`,
      secondary: `from ${r.current_employee_pct ?? 0}%`,
      created_at: r.created_at as string,
      effective_date: (r.effective_from_date as string | null) ?? null,
    })
  );

  const ewaRequests: PayClientRequest[] = (ewaReqRes.data ?? []).map((r) => ({
    id: r.id as string,
    type: "ewa",
    status: r.status as string,
    primary_amount: `£${Number(r.amount_requested).toFixed(2)}`,
    secondary: `+ £${Number(r.transaction_fee).toFixed(2)} fee`,
    created_at: r.created_at as string,
    effective_date: (r.payroll_period as string | null) ?? null,
  }));

  const notifications: PayClientNotification[] = (
    notificationsRes.data ?? []
  ).map((n) => ({
    id: n.id as string,
    type: n.type as string,
    title: n.title as string,
    body: (n.body as string | null) ?? null,
    url: (n.url as string | null) ?? null,
    read_at: (n.read_at as string | null) ?? null,
    created_at: n.created_at as string,
  }));

  const data: PayClientData = {
    first_name: emp.first_name,
    gross_annual: Number(grossAnnual.toFixed(2)),
    monthly_gross: Number(monthlyGross.toFixed(2)),
    employee_pension_pct: empPensionPct,
    employer_pension_pct: erPensionPct,
    salary_sacrifice_enabled: salarySacrifice,
    financial_health_score: totalScore,
    score_breakdown: {
      pension: pensionScore,
      salary_sacrifice: ssScore,
      ewa: ewaScore,
      ewa_count_90d: ewa90dayCount,
    },
    max_drawdown: Number(maxDrawdown.toFixed(2)),
    earned_so_far: Number(earnedSoFar.toFixed(2)),
    today_day: today,
    days_in_month: daysInMonth,
    next_pay_date: nextPayDate.toISOString().slice(0, 10),
    // Show EWA button if the module is active for this org (authoritative
    // gate) OR the legacy ewa_enabled boolean is set.
    ewa_enabled: !!ewaModuleRes.data || (org?.ewa_enabled ?? false),
    pension_requests: pensionRequests,
    ewa_requests: ewaRequests,
    notifications,
  };

  return <PayClient data={data} />;
}
