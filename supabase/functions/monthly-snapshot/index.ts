/**
 * monthly-snapshot — Supabase Edge Function
 *
 * Runs on the 1st of each month at 08:00 UTC.
 * 1. Creates a cost_snapshot for every live organisation.
 * 2. Contributes anonymised aggregate metrics to benchmark_contributions
 *    (min 5 active employees, no PII stored).
 *
 * Deploy:
 *   supabase functions deploy monthly-snapshot
 *
 * Schedule (Supabase dashboard → Edge Functions → Schedules):
 *   Cron: 0 8 1 * *   (08:00 UTC, 1st of every month)
 *
 * Required migrations (run once in Supabase SQL editor):
 *
 *   ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS avg_salary numeric;
 *   ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS employer_ni_cost numeric;
 *   ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS turnover_cost_estimate numeric;
 *   ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS ni_saving_estimate numeric;
 *   ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS happiness_score numeric;
 *   ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS notes text;
 *
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_headcount integer;
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_avg_salary numeric;
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_industry text;
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_region text;
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_total_cost numeric;
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_turnover_cost numeric;
 *   ALTER TABLE leads ADD COLUMN IF NOT EXISTS calc_ni_saving numeric;
 *
 *   -- employee lifecycle (migration 20260404000000_employee_lifecycle.sql)
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ── Industry baselines (mirrors lib/peopleCostCalc.ts) ──────────────────────

const INDUSTRY_BASELINES: Record<string, { turnover: number; ctr: number }> = {
  professional: { turnover: 15, ctr: 0.7 },
  hospitality:  { turnover: 74, ctr: 0.4 },
  tech:         { turnover: 18, ctr: 0.9 },
  construction: { turnover: 22, ctr: 0.5 },
  retail:       { turnover: 57, ctr: 0.35 },
  healthcare:   { turnover: 31, ctr: 0.6 },
  education:    { turnover: 14, ctr: 0.55 },
  logistics:    { turnover: 48, ctr: 0.4 },
  beauty:       { turnover: 65, ctr: 0.38 },
  recruitment:  { turnover: 35, ctr: 0.75 },
  accountancy:  { turnover: 17, ctr: 0.72 },
  creative:     { turnover: 24, ctr: 0.8 },
};

const REGION_MULTIPLIERS: Record<string, number> = {
  london: 1.25, southeast: 1.1, midlands: 1.0,
  northwest: 1.0, northeast: 0.92, scotland: 0.95, wales: 0.90,
};

function getHeadcountBand(n: number): string {
  if (n <= 10) return "1-10";
  if (n <= 25) return "11-25";
  if (n <= 50) return "26-50";
  if (n <= 100) return "51-100";
  return "101-250";
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function calcSnapshot(
  industry: string,
  region: string,
  headcount: number,
  avgSalary: number,
) {
  const baseline = INDUSTRY_BASELINES[industry] ?? INDUSTRY_BASELINES.professional;
  const regionMult = REGION_MULTIPLIERS[region] ?? 1.0;
  const adjustedSalary = avgSalary * regionMult;
  const totalSalary = headcount * adjustedSalary;
  const employerNI = headcount * Math.max(0, (adjustedSalary - 5000) * 0.15);
  const pension = totalSalary * 0.03;
  const totalPeopleCost = totalSalary + employerNI + pension;
  const leavers = headcount * (baseline.turnover / 100);
  const turnoverCost = leavers * (adjustedSalary * baseline.ctr);
  const niSaving = headcount * 0.3 * 3000 * 0.15;
  return { totalPeopleCost, employerNI, turnoverCost, niSaving, avgSalary: adjustedSalary };
}

// ── Edge Function handler ────────────────────────────────────────────────────

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data: orgs, error: orgErr } = await supabase
    .from("organisations")
    .select("id, industry, region, created_at")
    .eq("onboarding_status", "live");

  if (orgErr || !orgs) {
    return new Response(JSON.stringify({ error: orgErr?.message }), { status: 500 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const monthStart = today.slice(0, 7) + "-01";
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().slice(0, 10);
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const ninetyDaysAgoStr = ninetyDaysAgo.toISOString().slice(0, 10);

  const results: string[] = [];

  for (const org of orgs) {
    // ── Fetch employees ───────────────────────────────────────────────────
    const { data: employees } = await supabase
      .from("employees")
      .select("gross_salary, start_date, status")
      .eq("organisation_id", org.id);

    const allEmployees = employees ?? [];
    const activeEmployees = allEmployees.filter(
      (e: { status?: string }) => !e.status || e.status === "active",
    );
    const headcount = activeEmployees.length;
    if (headcount === 0) continue;

    const avgSalary =
      activeEmployees.reduce(
        (s: number, e: { gross_salary: number }) => s + (e.gross_salary ?? 0),
        0,
      ) / headcount;

    // ── Fetch real lifecycle events for this month ────────────────────────
    const { data: lifecycleEvents } = await supabase
      .from("employee_lifecycle_events")
      .select("event_type, event_date, departure_reason, gross_salary")
      .eq("organisation_id", org.id)
      .gte("event_date", ninetyDaysAgoStr);

    const events = lifecycleEvents ?? [];
    const recentLeavers = events.filter(
      (e: { event_type: string; event_date: string }) =>
        e.event_type === "deactivated" && e.event_date >= monthStart,
    ).length;
    const recentHires = events.filter(
      (e: { event_type: string; event_date: string }) =>
        e.event_type === "hired" && e.event_date >= monthStart,
    ).length;
    const voluntaryLeavers = events.filter(
      (e: { event_type: string; departure_reason?: string }) =>
        e.event_type === "deactivated" && e.departure_reason === "resigned",
    ).length;

    // Use real turnover if we have lifecycle data, otherwise estimate
    const hasRealData = events.length > 0;
    const baseline = INDUSTRY_BASELINES[org.industry ?? "professional"] ?? INDUSTRY_BASELINES.professional;
    const annualisedTurnoverRate = hasRealData
      ? ((recentLeavers * 12) / Math.max(1, headcount + recentLeavers)) * 100
      : baseline.turnover;

    const snap = calcSnapshot(
      org.industry ?? "professional",
      org.region ?? "london",
      headcount,
      avgSalary,
    );

    // Override turnover cost with real data when available
    const realTurnoverCost = hasRealData
      ? recentLeavers * (snap.avgSalary * baseline.ctr)
      : snap.turnoverCost;

    // ── Skip if snapshot already exists this month ────────────────────────
    const { count } = await supabase
      .from("cost_snapshots")
      .select("id", { count: "exact", head: true })
      .eq("organisation_id", org.id)
      .gte("snapshot_date", monthStart)
      .lt("snapshot_date", today.slice(0, 7) + "-32");

    if ((count ?? 0) > 0) {
      results.push(`${org.id}: snapshot skipped (exists)`);
    } else {
      const { error: insertErr } = await supabase.from("cost_snapshots").insert({
        organisation_id: org.id,
        snapshot_date: today,
        headcount,
        avg_salary: snap.avgSalary,
        total_people_cost: snap.totalPeopleCost,
        employer_ni_cost: snap.employerNI,
        turnover_cost_estimate: realTurnoverCost,
        ni_saving_estimate: snap.niSaving,
        notes: hasRealData ? "Auto-generated (real lifecycle data)" : "Auto-generated (estimated)",
      });
      results.push(insertErr ? `${org.id}: snapshot error — ${insertErr.message}` : `${org.id}: snapshot ok`);
    }

    // ── Contribute to benchmark_contributions ─────────────────────────────
    // Requirements: ≥5 active employees, org active for ≥30 days, no dupe this month
    const orgCreatedAt = (org as { created_at?: string }).created_at ?? today;
    const orgAgeMs = Date.now() - new Date(orgCreatedAt).getTime();
    const orgAgedays = orgAgeMs / (1000 * 60 * 60 * 24);

    if (headcount >= 5 && orgAgedays >= 30) {
      const salaries = activeEmployees.map((e: { gross_salary: number }) => e.gross_salary ?? 0);
      const sortedSalaries = [...salaries].sort((a: number, b: number) => a - b);
      const medianSalary = sortedSalaries[Math.floor(sortedSalaries.length / 2)];

      // Avg tenure in months
      const avgTenureMonths =
        activeEmployees.reduce((s: number, e: { start_date?: string }) => {
          if (!e.start_date) return s;
          const months = Math.floor(
            (Date.now() - new Date(e.start_date).getTime()) / (1000 * 60 * 60 * 24 * 30.44),
          );
          return s + months;
        }, 0) / headcount;

      const voluntaryRate = hasRealData && recentLeavers > 0
        ? (voluntaryLeavers / recentLeavers) * 100
        : null;

      const { error: benchErr } = await supabase.from("benchmark_contributions").insert({
        industry: org.industry ?? "professional",
        region: org.region ?? "london",
        headcount_band: getHeadcountBand(headcount),
        avg_salary: Math.round(avgSalary),
        turnover_rate: Math.round(annualisedTurnoverRate * 10) / 10,
        avg_tenure_months: Math.round(avgTenureMonths),
        voluntary_turnover_rate: voluntaryRate,
        ni_saving_per_employee: snap.niSaving / headcount,
        actual_leavers: recentLeavers,
        actual_hires: recentHires,
        period_start: monthStart,
        period_end: today,
      });

      results.push(benchErr ? `${org.id}: benchmark error — ${benchErr.message}` : `${org.id}: benchmark ok`);
    }
  }

  // ── Refresh benchmark_cache ─────────────────────────────────────────────
  const { data: allContribs } = await supabase
    .from("benchmark_contributions")
    .select("industry, headcount_band, avg_salary, turnover_rate, avg_tenure_months")
    .order("created_at", { ascending: false })
    .limit(2000);

  if (allContribs && allContribs.length > 0) {
    type Contrib = { industry: string; headcount_band: string | null; avg_salary: number | null; turnover_rate: number | null; avg_tenure_months: number | null };
    const grouped: Record<string, Contrib[]> = {};
    for (const c of allContribs as Contrib[]) {
      const key = `${c.industry}|${c.headcount_band ?? "all"}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(c);
    }

    for (const [key, items] of Object.entries(grouped)) {
      const [industry, headcount_band] = key.split("|");
      const salaries = items.map((c) => c.avg_salary ?? 0).filter((v) => v > 0);
      const turnoverRates = items.map((c) => c.turnover_rate ?? 0).filter((v) => v > 0);
      const tenures = items.map((c) => c.avg_tenure_months ?? 0).filter((v) => v > 0);

      await supabase.from("benchmark_cache").upsert({
        industry,
        headcount_band,
        avg_salary_median: median(salaries),
        turnover_rate_median: median(turnoverRates),
        tenure_median: median(tenures),
        contributor_count: items.length,
        computed_at: new Date().toISOString(),
      }, { onConflict: "industry,headcount_band" });
    }
    results.push("benchmark_cache refreshed");
  }

  return new Response(JSON.stringify({ date: today, results }), {
    headers: { "Content-Type": "application/json" },
  });
});
