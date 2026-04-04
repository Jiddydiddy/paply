"use client";

/*
  SQL migrations required in Supabase before this page is fully functional:

  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS avg_salary numeric;
  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS employer_ni_cost numeric;
  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS turnover_cost_estimate numeric;
  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS ni_saving_estimate numeric;
  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS happiness_score numeric;
  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS notes text;
  ALTER TABLE cost_snapshots ADD COLUMN IF NOT EXISTS organisation_id uuid references organisations(id);

  CREATE TABLE IF NOT EXISTS cost_snapshots (
    id uuid primary key default gen_random_uuid(),
    organisation_id uuid references organisations(id),
    snapshot_date date not null default current_date,
    headcount integer,
    avg_salary numeric,
    total_people_cost numeric,
    employer_ni_cost numeric,
    turnover_cost_estimate numeric,
    ni_saving_estimate numeric,
    benefits_roi numeric,
    happiness_score numeric,
    notes text,
    created_at timestamptz default now()
  );
*/

import { useState, useMemo, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import {
  calcPeopleCost, fmtGBP, INDUSTRIES, REGIONS,
  type CalcResult,
} from "@/lib/peopleCostCalc";
import { formatCurrency } from "@/lib/utils";
import { Download, Plus, Brain } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface Snapshot {
  id: string;
  snapshot_date: string;
  headcount: number | null;
  avg_salary: number | null;
  total_people_cost: number | null;
  employer_ni_cost: number | null;
  turnover_cost_estimate: number | null;
  ni_saving_estimate: number | null;
  happiness_score: number | null;
  notes: string | null;
}

interface Props {
  orgId: string;
  orgName: string;
  headcount: number;
  avgSalary: number;
  industry: string;
  region: string;
  snapshots: Snapshot[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

const tooltipStyle = {
  backgroundColor: "#111418",
  border: "1px solid #1E2530",
  borderRadius: "8px",
  color: "#F4F3EF",
  fontSize: "12px",
};

function MetricCard({
  label, value, sub, coral, green, amber,
}: {
  label: string; value: string; sub?: string;
  coral?: boolean; green?: boolean; amber?: boolean;
}) {
  const color = coral ? "text-coral" : green ? "text-green" : amber ? "text-amber-400" : "text-cream";
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-5">
      <p className="text-xs text-cream-muted uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-2xl font-bold font-display ${color}`}>{value}</p>
      {sub && <p className="text-xs text-cream-muted mt-1">{sub}</p>}
    </div>
  );
}

function SectionTip({ text }: { text: string }) {
  return (
    <div className="bg-coral/[0.05] border border-coral/[0.15] rounded-xl p-4">
      <p className="text-sm text-cream/70 leading-relaxed">
        <span className="text-coral font-semibold">Paply insight: </span>{text}
      </p>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export default function WorkforceClient({
  orgId, orgName, headcount: initHeadcount, avgSalary: initSalary,
  industry: initIndustry, region: initRegion, snapshots: initSnapshots,
}: Props) {
  const [mode, setMode] = useState<"snapshot" | "track">("snapshot");
  const [snapshots, setSnapshots] = useState<Snapshot[]>(initSnapshots);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [snapshotNote, setSnapshotNote] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [activeLines, setActiveLines] = useState({
    people_cost: true,
    turnover: true,
    ni_saving: true,
    happiness: false,
  });

  const calc = useMemo<CalcResult>(
    () => calcPeopleCost({ industry: initIndustry, region: initRegion, headcount: initHeadcount, avgSalary: initSalary }),
    [initIndustry, initRegion, initHeadcount, initSalary]
  );

  // Chart data from snapshots
  const chartData = useMemo(() => {
    return [...snapshots]
      .reverse()
      .slice(-12)
      .map((s) => ({
        month: new Date(s.snapshot_date).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
        people_cost: s.total_people_cost ?? 0,
        turnover: s.turnover_cost_estimate ?? 0,
        ni_saving: s.ni_saving_estimate ?? 0,
        happiness: s.happiness_score ?? null,
      }));
  }, [snapshots]);

  // ROI callout values
  const firstSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const latestSnapshot = snapshots.length > 0 ? snapshots[0] : null;
  const totalNISaved = snapshots.reduce((s, snap) => s + (snap.ni_saving_estimate ?? 0), 0);
  const happinessDelta =
    firstSnapshot?.happiness_score != null && latestSnapshot?.happiness_score != null
      ? latestSnapshot.happiness_score - firstSnapshot.happiness_score
      : null;

  const takeSnapshot = useCallback(async () => {
    setSavingSnapshot(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from("cost_snapshots").insert({
        organisation_id: orgId,
        snapshot_date: new Date().toISOString().slice(0, 10),
        headcount: initHeadcount,
        avg_salary: initSalary,
        total_people_cost: calc.totalPeopleCost,
        employer_ni_cost: calc.totalNI,
        turnover_cost_estimate: calc.turnoverCost,
        ni_saving_estimate: calc.niSavingOpportunity,
        notes: snapshotNote || null,
      }).select().single();

      if (!error && data) {
        setSnapshots((prev) => [data as Snapshot, ...prev]);
      }
    } catch {
      // Silent fail
    }
    setSavingSnapshot(false);
    setSnapshotNote("");
    setShowNoteInput(false);
  }, [orgId, initHeadcount, initSalary, calc, snapshotNote]);

  const exportCSV = useCallback(() => {
    const headers = ["Date", "Headcount", "Avg Salary", "Total People Cost", "NI Cost", "Turnover Est.", "NI Saving", "Happiness", "Notes"];
    const rows = snapshots.map((s) => [
      s.snapshot_date,
      s.headcount ?? "",
      s.avg_salary ?? "",
      s.total_people_cost ?? "",
      s.employer_ni_cost ?? "",
      s.turnover_cost_estimate ?? "",
      s.ni_saving_estimate ?? "",
      s.happiness_score ?? "",
      s.notes ?? "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paply-intelligence-${orgName.replace(/\s+/g, "-").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [snapshots, orgName]);

  const industryLabel = INDUSTRIES.find((i) => i.value === initIndustry)?.label ?? initIndustry;
  const regionLabel = REGIONS.find((r) => r.value === initRegion)?.label ?? initRegion;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Brain className="w-5 h-5 text-coral" />
            <h1 className="text-2xl font-bold text-cream font-display">People Cost Intelligence</h1>
          </div>
          <p className="text-sm text-cream-muted">
            {industryLabel} · {regionLabel} · {initHeadcount} employees · avg {formatCurrency(initSalary)}/yr
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border border-surface-border">
            {(["snapshot", "track"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  mode === m ? "bg-coral text-white" : "bg-surface text-cream-muted hover:text-cream"
                }`}
              >
                {m === "snapshot" ? "Current snapshot" : "Track improvement"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Mode A: Current Snapshot ── */}
      {mode === "snapshot" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs text-cream-muted uppercase tracking-wider mb-3 font-semibold">Your actual numbers</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Total people cost" value={fmtGBP(calc.totalPeopleCost)} sub="salary + NI + pension" coral />
              <MetricCard label="Employer NI liability" value={fmtGBP(calc.totalNI)} sub="15% above £5k threshold" />
              <MetricCard label="Annual turnover cost" value={fmtGBP(calc.turnoverCost)} sub={`${calc.leavers.toFixed(1)} leavers/yr (${calc.turnoverRate}% rate)`} coral />
              <MetricCard label="NI savings opportunity" value={fmtGBP(calc.niSavingOpportunity)} sub="via salary sacrifice" green />
            </div>
          </div>

          <div>
            <p className="text-xs text-cream-muted uppercase tracking-wider mb-3 font-semibold">Logged-in insights</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MetricCard
                label="Benefits ROI"
                value="Coming soon"
                sub="Add benefits to see your ROI"
                green
              />
              <MetricCard
                label="Salary sacrifice saving"
                value={fmtGBP(calc.niSavingOpportunity)}
                sub="Estimate — configure in settings for actuals"
                green
              />
              <div className="bg-surface border border-surface-border rounded-xl p-5">
                <p className="text-xs text-cream-muted uppercase tracking-wider mb-2">Happiness + turnover correlation</p>
                <p className="text-sm text-cream-muted leading-relaxed mt-1">
                  Teams with happiness scores above 70 have 40% lower turnover risk.{" "}
                  <a href="/happiness" className="text-coral underline underline-offset-2">Run a pulse survey →</a>
                </p>
              </div>
            </div>
          </div>

          {/* Take snapshot */}
          <div className="bg-surface border border-surface-border rounded-xl p-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-sm font-semibold text-cream">Save today&apos;s snapshot</p>
                <p className="text-xs text-cream-muted mt-0.5">Capture your current numbers to track improvement over time.</p>
              </div>
              <button
                onClick={() => setShowNoteInput((v) => !v)}
                className="flex items-center gap-2 bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                Take snapshot now
              </button>
            </div>
            {showNoteInput && (
              <div className="mt-4 flex gap-3">
                <input
                  type="text"
                  placeholder='e.g. "Before salary sacrifice rollout" or "After new hire"'
                  value={snapshotNote}
                  onChange={(e) => setSnapshotNote(e.target.value)}
                  className="flex-1 bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream placeholder-cream-muted focus:outline-none focus:border-coral/50 transition-colors"
                />
                <button
                  onClick={takeSnapshot}
                  disabled={savingSnapshot}
                  className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {savingSnapshot ? "Saving…" : "Save"}
                </button>
              </div>
            )}
          </div>

          <SectionTip text={`Your ${industryLabel} industry has a ${calc.turnoverRate}% average turnover rate. Each leaver costs you approximately ${fmtGBP(calc.costToReplaceOne)}. Competitive salaries and benefits reduce this risk measurably.`} />
        </div>
      )}

      {/* ── Mode B: Track Improvement ── */}
      {mode === "track" && (
        <div className="space-y-6">
          {/* Chart */}
          <div className="bg-surface border border-surface-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <p className="text-sm font-semibold text-cream">Cost trends over time</p>
              <div className="flex flex-wrap gap-2">
                {([ ["people_cost", "People cost", "#FF4D3D"], ["turnover", "Turnover est.", "#F59E0B"], ["ni_saving", "NI saving", "#00E27A"], ["happiness", "Happiness", "#60A5FA"] ] as const).map(([key, label, color]) => (
                  <button
                    key={key}
                    onClick={() => setActiveLines((p) => ({ ...p, [key]: !p[key as keyof typeof p] }))}
                    className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors"
                    style={{
                      borderColor: activeLines[key as keyof typeof activeLines] ? color : "rgba(255,255,255,0.1)",
                      color: activeLines[key as keyof typeof activeLines] ? color : "rgba(244,243,239,0.4)",
                      backgroundColor: activeLines[key as keyof typeof activeLines] ? `${color}15` : "transparent",
                    }}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {chartData.length < 2 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Brain className="w-10 h-10 text-cream-muted/30 mb-3" />
                <p className="text-sm font-medium text-cream mb-1">No snapshot data yet</p>
                <p className="text-xs text-cream-muted max-w-xs">Take your first snapshot on the Current snapshot tab to start tracking improvement over time.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" />
                  <XAxis dataKey="month" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tickFormatter={(v: number) => `£${(v / 1000).toFixed(0)}k`} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tickFormatter={(v: number) => `${v}`} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number, name: string) => name === "happiness" ? v : formatCurrency(v)} />
                  <Legend wrapperStyle={{ fontSize: "12px", color: "#9A9891" }} />
                  {activeLines.people_cost && <Line yAxisId="left" type="monotone" dataKey="people_cost" name="Total people cost" stroke="#FF4D3D" strokeWidth={2} dot={{ r: 3, fill: "#FF4D3D" }} />}
                  {activeLines.turnover && <Line yAxisId="left" type="monotone" dataKey="turnover" name="Turnover estimate" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3, fill: "#F59E0B" }} />}
                  {activeLines.ni_saving && <Line yAxisId="left" type="monotone" dataKey="ni_saving" name="NI saving" stroke="#00E27A" strokeWidth={2} dot={{ r: 3, fill: "#00E27A" }} />}
                  {activeLines.happiness && <Line yAxisId="right" type="monotone" dataKey="happiness" name="Happiness" stroke="#60A5FA" strokeWidth={2} dot={{ r: 3, fill: "#60A5FA" }} />}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* ROI callout */}
          <div className="bg-green/[0.05] border border-green/[0.15] rounded-xl p-5 space-y-3">
            <p className="text-sm font-bold text-green">Since you joined Paply</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-cream-muted">People cost visibility</p>
                <p className="text-sm text-cream mt-0.5">You now know your <span className="text-cream font-semibold">{fmtGBP(calc.totalPeopleCost)}</span> total people cost — previously unknown</p>
              </div>
              <div>
                <p className="text-xs text-cream-muted">NI optimisation identified</p>
                <p className="text-sm text-green font-semibold mt-0.5">{fmtGBP(totalNISaved || calc.niSavingOpportunity)} potential saving identified</p>
              </div>
              <div>
                <p className="text-xs text-cream-muted">Turnover cost risk</p>
                <p className="text-sm text-cream mt-0.5">
                  Your risk is <span className="text-coral font-semibold">{fmtGBP(calc.turnoverCost)}/yr</span> — model improvements on the snapshot tab
                </p>
              </div>
              {happinessDelta !== null && (
                <div>
                  <p className="text-xs text-cream-muted">Happiness trend</p>
                  <p className={`text-sm font-semibold mt-0.5 ${happinessDelta >= 0 ? "text-green" : "text-coral"}`}>
                    {happinessDelta >= 0 ? "↑" : "↓"} {Math.abs(happinessDelta).toFixed(1)} points since first snapshot
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Snapshot table */}
          <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
              <p className="text-sm font-semibold text-cream">Snapshot history</p>
              <button onClick={exportCSV} className="flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream border border-surface-border rounded-lg px-3 py-1.5 transition-colors">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
            {snapshots.length === 0 ? (
              <p className="text-sm text-cream-muted text-center py-10">No snapshots yet. Take your first snapshot from the Current snapshot tab.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-surface-border">
                      {["Month", "Headcount", "Avg Salary", "People Cost", "Turnover Risk", "NI Saving", "Happiness", "Notes"].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {snapshots.map((s, i) => (
                      <tr key={s.id} className={`border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors ${i === 0 ? "bg-green/[0.02]" : ""}`}>
                        <td className="px-4 py-3 text-sm text-cream whitespace-nowrap">
                          {new Date(s.snapshot_date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
                        </td>
                        <td className="px-4 py-3 text-sm text-cream-muted">{s.headcount ?? "—"}</td>
                        <td className="px-4 py-3 text-sm font-mono text-cream-muted">{s.avg_salary ? formatCurrency(s.avg_salary) : "—"}</td>
                        <td className="px-4 py-3 text-sm font-mono text-cream">{s.total_people_cost ? formatCurrency(s.total_people_cost) : "—"}</td>
                        <td className="px-4 py-3 text-sm font-mono text-amber-400">{s.turnover_cost_estimate ? formatCurrency(s.turnover_cost_estimate) : "—"}</td>
                        <td className="px-4 py-3 text-sm font-mono text-green">{s.ni_saving_estimate ? formatCurrency(s.ni_saving_estimate) : "—"}</td>
                        <td className="px-4 py-3 text-sm text-cream-muted">{s.happiness_score != null ? `${s.happiness_score}/100` : "—"}</td>
                        <td className="px-4 py-3 text-xs text-cream-muted max-w-[180px] truncate">{s.notes ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
