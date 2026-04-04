/**
 * monthly-snapshot — Supabase Edge Function
 *
 * Runs on the 1st of each month at 08:00 UTC.
 * Creates a cost_snapshot for every live organisation based on their current
 * employee data (headcount, avg salary → all cost calculations).
 *
 * Deploy:
 *   supabase functions deploy monthly-snapshot
 *
 * Schedule (in Supabase dashboard → Edge Functions → Schedules):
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
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Industry baselines (mirrors lib/peopleCostCalc.ts)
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

function calcSnapshot(industry: string, region: string, headcount: number, avgSalary: number) {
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

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Fetch all live organisations with their industry/region
  const { data: orgs, error: orgErr } = await supabase
    .from("organisations")
    .select("id, industry, region")
    .eq("onboarding_status", "live");

  if (orgErr || !orgs) {
    return new Response(JSON.stringify({ error: orgErr?.message }), { status: 500 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const results: string[] = [];

  for (const org of orgs) {
    // Fetch employees for this org
    const { data: employees } = await supabase
      .from("employees")
      .select("gross_salary")
      .eq("organisation_id", org.id);

    const headcount = employees?.length ?? 0;
    if (headcount === 0) continue;

    const avgSalary = employees!.reduce((s: number, e: { gross_salary: number }) => s + (e.gross_salary ?? 0), 0) / headcount;
    const snap = calcSnapshot(org.industry ?? "professional", org.region ?? "london", headcount, avgSalary);

    // Skip if a snapshot already exists for this org this month
    const { count } = await supabase
      .from("cost_snapshots")
      .select("id", { count: "exact", head: true })
      .eq("organisation_id", org.id)
      .gte("snapshot_date", today.slice(0, 7) + "-01")
      .lt("snapshot_date", today.slice(0, 7) + "-32");

    if ((count ?? 0) > 0) {
      results.push(`${org.id}: skipped (snapshot exists)`);
      continue;
    }

    const { error: insertErr } = await supabase.from("cost_snapshots").insert({
      organisation_id: org.id,
      snapshot_date: today,
      headcount,
      avg_salary: snap.avgSalary,
      total_people_cost: snap.totalPeopleCost,
      employer_ni_cost: snap.employerNI,
      turnover_cost_estimate: snap.turnoverCost,
      ni_saving_estimate: snap.niSaving,
      notes: "Auto-generated monthly snapshot",
    });

    results.push(insertErr ? `${org.id}: error — ${insertErr.message}` : `${org.id}: ok`);
  }

  return new Response(JSON.stringify({ date: today, results }), {
    headers: { "Content-Type": "application/json" },
  });
});
