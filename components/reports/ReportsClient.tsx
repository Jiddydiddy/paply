"use client";

import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import { calculateEmployerNI } from "@/lib/utils";
import { calcPeopleCost, fmtGBP, INDUSTRY_BASELINES } from "@/lib/peopleCostCalc";
import { useRef, useMemo, useState, useCallback } from "react";
import { Download, Filter } from "lucide-react";
import {
  calculateRetentionMetrics,
  calculateGrowthMetrics,
  identifyFlightRisk,
  costOfLeavers,
  type LifecycleEvent,
  type EmployeeForMetrics,
} from "@/lib/retentionMetrics";

// ── Types ──────────────────────────────────────────────────────────────────

interface EmployeeData {
  id: string;
  gross_salary: number;
  department: string | null;
  start_date?: string;
  status?: string;
}

interface SnapshotData {
  snapshot_date: string;
  total_payroll_cost: number;
  total_people_cost: number;
  headcount: number;
  ni_saving_estimate?: number | null;
  turnover_cost_estimate?: number | null;
  happiness_score?: number | null;
}

interface LifecycleEventWithEmployee extends LifecycleEvent {
  employeeFirstName?: string | null;
  employeeLastName?: string | null;
}

interface Props {
  employees: EmployeeData[];
  snapshots: SnapshotData[];
  orgName: string;
  orgIndustry?: string;
  orgRegion?: string;
  lifecycleEvents?: LifecycleEventWithEmployee[];
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatCard({ label, value, sub, accent }: {
  label: string; value: string; sub?: string; accent?: "coral" | "green";
}) {
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-5">
      <p className="text-xs text-cream-muted uppercase tracking-wider mb-2">{label}</p>
      <p className={`text-2xl font-bold ${accent === "coral" ? "text-coral" : accent === "green" ? "text-green" : "text-cream"}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-cream-muted mt-1">{sub}</p>}
    </div>
  );
}

function SectionHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-bold text-cream">{title}</h2>
      <p className="text-sm text-cream-muted">{sub}</p>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: "#111418",
  border: "1px solid #1E2530",
  borderRadius: "8px",
  color: "#F4F3EF",
};

const EVENT_COLORS: Record<string, { dot: string; text: string; label: string }> = {
  hired:            { dot: "bg-green",      text: "text-green",      label: "Hired" },
  activated:        { dot: "bg-green",      text: "text-green",      label: "Activated" },
  reactivated:      { dot: "bg-green",      text: "text-green",      label: "Reactivated" },
  deactivated:      { dot: "bg-coral",      text: "text-coral",      label: "Left" },
  salary_change:    { dot: "bg-amber-400",  text: "text-amber-400",  label: "Salary changed" },
  department_change:{ dot: "bg-blue-400",   text: "text-blue-400",   label: "Dept. changed" },
  promoted:         { dot: "bg-purple-400", text: "text-purple-400", label: "Promoted" },
  leave_started:    { dot: "bg-amber-400",  text: "text-amber-400",  label: "Leave started" },
  leave_ended:      { dot: "bg-green",      text: "text-green",      label: "Leave ended" },
};

// ── Main component ─────────────────────────────────────────────────────────

export default function ReportsClient({
  employees, snapshots, orgName,
  orgIndustry = "professional", orgRegion = "london",
  lifecycleEvents = [],
}: Props) {
  const reportCardRef = useRef<HTMLDivElement>(null);
  const [timelineFilter, setTimelineFilter] = useState<string>("all");
  const [timelineDept, setTimelineDept] = useState<string>("all");

  // ── People cost calculations ──────────────────────────────────────────
  const headcount = employees.length;
  const avgSalary = headcount > 0
    ? employees.reduce((s, e) => s + e.gross_salary, 0) / headcount
    : 35000;

  const roiCalc = calcPeopleCost({ industry: orgIndustry, region: orgRegion, headcount, avgSalary });
  const baseline = INDUSTRY_BASELINES[orgIndustry] ?? INDUSTRY_BASELINES.professional;

  // ── Retention metrics ─────────────────────────────────────────────────
  const employeesForMetrics: EmployeeForMetrics[] = useMemo(
    () => employees.map((e) => ({
      id: e.id,
      department: e.department,
      start_date: e.start_date ?? new Date().toISOString().slice(0, 10),
      gross_salary: e.gross_salary,
      status: e.status ?? "active",
    })),
    [employees]
  );

  const retention = useMemo(
    () => calculateRetentionMetrics(lifecycleEvents, employeesForMetrics, baseline.turnover, 365),
    [lifecycleEvents, employeesForMetrics, baseline.turnover]
  );

  const growth = useMemo(
    () => calculateGrowthMetrics(lifecycleEvents, employeesForMetrics),
    [lifecycleEvents, employeesForMetrics]
  );

  const flightRisks = useMemo(
    () => identifyFlightRisk(employeesForMetrics, lifecycleEvents, baseline.turnover),
    [employeesForMetrics, lifecycleEvents, baseline.turnover]
  );

  const leaversCost = useMemo(
    () => costOfLeavers(lifecycleEvents, baseline.ctr),
    [lifecycleEvents, baseline.ctr]
  );

  const avgTenureYears = retention.avgTenureMonths > 0
    ? (retention.avgTenureMonths / 12).toFixed(1)
    : null;

  // ── ROI metrics ───────────────────────────────────────────────────────
  const totalNIIdentified = snapshots.reduce((s, snap) => s + (snap.ni_saving_estimate ?? 0), 0);
  const payRunsCompleted = snapshots.length;
  const timeSavedHours = (headcount * 20 * payRunsCompleted) / 60;
  const estimatedSubCost = headcount * 5 * payRunsCompleted;
  const platformROI = estimatedSubCost > 0
    ? Math.max(1, Math.round((roiCalc.niSavingOpportunity + roiCalc.turnoverCost * 0.1) / estimatedSubCost))
    : null;

  const trendData = snapshots.slice(-6).map((s) => ({
    month: new Date(s.snapshot_date).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
    people_cost: s.total_people_cost ?? 0,
    turnover: s.turnover_cost_estimate ?? 0,
    ni_saving: s.ni_saving_estimate ?? 0,
  }));

  let recommendation = "";
  if (roiCalc.turnoverRate > 30) {
    recommendation = `Consider a salary review — your ${orgIndustry} turnover rate is ${roiCalc.turnoverRate}%, costing ~${fmtGBP(roiCalc.turnoverCost)}/yr.`;
  } else if (roiCalc.niSavingOpportunity > 1000) {
    recommendation = `Increasing salary sacrifice participation to 50% saves an additional ${fmtGBP(roiCalc.niSavingOpportunity * 0.4)}.`;
  } else {
    recommendation = `Send a pulse survey this week to measure team sentiment and identify retention risks early.`;
  }

  const currentMonth = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const prevMonthCost = snapshots.length >= 2 ? snapshots[snapshots.length - 2].total_people_cost ?? 0 : 0;
  const thisMonthCost = snapshots.length >= 1 ? snapshots[snapshots.length - 1].total_people_cost ?? roiCalc.totalPeopleCost : roiCalc.totalPeopleCost;
  const costDelta = prevMonthCost > 0 ? ((thisMonthCost - prevMonthCost) / prevMonthCost) * 100 : 0;

  const totalMonthlyPayroll = employees.reduce((s, e) => s + e.gross_salary / 12, 0);
  const totalMonthlyEmployerNI = employees.reduce((s, e) => s + calculateEmployerNI(e.gross_salary) / 12, 0);

  const deptMap: Record<string, { total: number; count: number }> = {};
  employees.forEach((e) => {
    const d = e.department ?? "Other";
    deptMap[d] = deptMap[d] ?? { total: 0, count: 0 };
    deptMap[d].total += e.gross_salary;
    deptMap[d].count += 1;
  });
  const deptData = Object.entries(deptMap)
    .map(([dept, v]) => ({ dept, avgSalary: v.total / v.count, count: v.count }))
    .sort((a, b) => b.avgSalary - a.avgSalary);

  const niTrend = snapshots.length >= 2
    ? snapshots.map((s) => ({
        month: new Date(s.snapshot_date).toLocaleDateString("en-GB", { month: "short" }),
        ni: s.total_people_cost - s.total_payroll_cost,
      }))
    : [{ month: "Oct", ni: 2100 }, { month: "Nov", ni: 2200 }, { month: "Dec", ni: 2180 }, { month: "Jan", ni: 2300 }, { month: "Feb", ni: 2250 }, { month: "Mar", ni: 2400 }];

  const happinessTrend = [
    { month: "Oct", score: 72 }, { month: "Nov", score: 75 }, { month: "Dec", score: 68 },
    { month: "Jan", score: 74 }, { month: "Feb", score: 78 }, { month: "Mar", score: 81 },
  ];

  const featureUsage = [
    { feature: "Dashboard", clicks: 342 }, { feature: "Employees", clicks: 289 },
    { feature: "Payroll", clicks: 156 }, { feature: "Benefits", clicks: 134 },
    { feature: "Surveys", clicks: 98 }, { feature: "Reports", clicks: 67 },
  ];

  const benefitsUptake = [
    { benefit: "Pension", uptake: 92 }, { benefit: "Healthcare", uptake: 67 },
    { benefit: "Cycle to Work", uptake: 28 }, { benefit: "Gym", uptake: 41 },
    { benefit: "EAP", uptake: 15 },
  ];

  // ── Timeline ──────────────────────────────────────────────────────────
  const d90 = new Date();
  d90.setDate(d90.getDate() - 90);
  const d90str = d90.toISOString().slice(0, 10);

  const allDepts = useMemo(() => {
    const depts = new Set(lifecycleEvents.map((e) => e.department ?? "Unknown"));
    return ["all", ...Array.from(depts).sort()];
  }, [lifecycleEvents]);

  const filteredTimeline = useMemo(() => {
    return lifecycleEvents
      .filter((e) => e.event_date >= d90str)
      .filter((e) => timelineFilter === "all" || e.event_type === timelineFilter)
      .filter((e) => timelineDept === "all" || (e.department ?? "Unknown") === timelineDept);
  }, [lifecycleEvents, d90str, timelineFilter, timelineDept]);

  const exportTimeline = useCallback(() => {
    const headers = ["Date", "Employee", "Event", "Department", "Notes"];
    const rows = filteredTimeline.map((e) => {
      const name = e.employeeFirstName
        ? `${e.employeeFirstName} ${(e.employeeLastName ?? "").slice(0, 1)}.`
        : "—";
      return [e.event_date, name, EVENT_COLORS[e.event_type]?.label ?? e.event_type, e.department ?? "—", e.notes ?? ""];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "paply-lifecycle-timeline.csv"; a.click();
    URL.revokeObjectURL(url);
  }, [filteredTimeline]);

  const printReport = () => {
    if (!reportCardRef.current) return;
    const content = reportCardRef.current.innerHTML;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Paply Monthly Report — ${currentMonth}</title><style>body{font-family:sans-serif;padding:32px;color:#111;background:#fff}h2{margin-bottom:4px}p{margin:2px 0;font-size:14px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}.card{border:1px solid #eee;border-radius:8px;padding:12px}.label{font-size:10px;color:#777;text-transform:uppercase}.value{font-size:20px;font-weight:700;margin:4px 0}.rec{background:#fff8f8;border:1px solid #fce;border-radius:8px;padding:12px;margin-top:12px;font-size:13px}</style></head><body>${content}</body></html>`);
    w.document.close();
    w.print();
  };

  const highFlightRisks = flightRisks.filter((r) => r.riskLevel === "high");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-cream">Reports</h1>
        <p className="text-sm text-cream-muted mt-0.5">Analytics and insights for {orgName}</p>
      </div>

      {/* ── Section 0: People Cost ROI ── */}
      <section>
        <SectionHeader title="People Cost ROI" sub="The value Paply has surfaced since you joined" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total value identified" value={fmtGBP(totalNIIdentified || roiCalc.niSavingOpportunity)} sub="NI savings opportunity" accent="green" />
          <StatCard label="Turnover cost modelled" value={fmtGBP(roiCalc.turnoverCost)} sub="annual risk identified" accent="coral" />
          <StatCard label="Time saved on admin" value={`${timeSavedHours > 0 ? timeSavedHours.toFixed(0) : "—"} hrs`} sub={`${payRunsCompleted} pay runs × ${headcount} employees`} />
          <StatCard label="Platform ROI" value={platformROI ? `${platformROI}x` : "—"} sub="value vs subscription cost" accent="green" />
        </div>

        {trendData.length >= 2 && (
          <div className="bg-surface border border-surface-border rounded-xl p-5 mb-6">
            <p className="text-sm font-semibold text-cream mb-4">6-month cost trend</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" />
                <XAxis dataKey="month" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => `£${(v / 1000).toFixed(0)}k`} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                <Line type="monotone" dataKey="people_cost" name="People cost" stroke="#FF4D3D" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="ni_saving" name="NI saving" stroke="#00E27A" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="turnover" name="Turnover est." stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm font-semibold text-cream">Monthly report card</p>
            <button onClick={printReport} className="flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream border border-surface-border rounded-lg px-3 py-1.5 transition-colors">
              Download monthly report
            </button>
          </div>
          <div ref={reportCardRef}>
            <h2 className="text-lg font-bold text-cream font-display">{orgName}</h2>
            <p className="text-xs text-cream-muted mb-4">{currentMonth}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[
                { label: "Total people cost", value: fmtGBP(thisMonthCost), color: "text-coral" },
                { label: "vs last month", value: prevMonthCost > 0 ? `${costDelta >= 0 ? "+" : ""}${costDelta.toFixed(1)}%` : "—", color: costDelta > 0 ? "text-coral" : "text-green" },
                { label: "NI saving identified", value: fmtGBP(roiCalc.niSavingOpportunity), color: "text-green" },
                { label: "Turnover risk", value: fmtGBP(roiCalc.turnoverCost), color: "text-amber-400" },
              ].map((card) => (
                <div key={card.label} className="bg-background rounded-lg border border-surface-border p-3">
                  <p className="text-[10px] text-cream-muted uppercase tracking-wider">{card.label}</p>
                  <p className={`text-lg font-bold font-display mt-1 ${card.color}`}>{card.value}</p>
                </div>
              ))}
            </div>
            <div className="bg-coral/[0.06] border border-coral/[0.15] rounded-lg p-3">
              <p className="text-xs font-semibold text-coral uppercase tracking-wider mb-1">Key recommendation</p>
              <p className="text-sm text-cream/80">{recommendation}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 1: Retention & Growth ── */}
      <section>
        <SectionHeader
          title="Retention & Growth"
          sub={retention.isReal ? "Based on your real employee lifecycle data" : "Based on industry estimates — track employee status for real numbers"}
        />

        {!retention.isReal && (
          <div className="mb-4 bg-surface-hover border border-surface-border rounded-xl p-4 text-sm text-cream-muted">
            <span className="font-medium text-cream">Estimates shown</span> — add employees and use the Deactivate action to track real departures. Your numbers will update automatically.
          </div>
        )}

        {/* Retention cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <StatCard
            label="Retention rate"
            value={`${retention.retentionRate}%`}
            sub={retention.isReal ? "last 12 months" : "industry estimate"}
            accent={retention.retentionRate >= 85 ? "green" : "coral"}
          />
          <StatCard
            label="Avg employee tenure"
            value={avgTenureYears ? `${avgTenureYears} yrs` : "—"}
            sub={`${retention.avgTenureMonths} months`}
          />
          <StatCard
            label="Voluntary turnover"
            value={retention.isReal ? `${retention.voluntaryTurnoverRate}%` : "—"}
            sub={retention.isReal ? `${retention.voluntaryLeavers} of ${retention.leavers} leavers resigned` : "Track departures for real data"}
            accent={retention.voluntaryTurnoverRate > baseline.turnover ? "coral" : undefined}
          />
          <StatCard
            label="Cost of leavers"
            value={leaversCost > 0 ? fmtGBP(leaversCost) : "—"}
            sub={retention.isReal ? "recruitment + onboarding cost" : "No recorded departures"}
            accent={leaversCost > 0 ? "coral" : undefined}
          />
        </div>

        {/* Growth cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Net headcount change"
            value={retention.isReal ? `${retention.growthRate >= 0 ? "+" : ""}${retention.hires - retention.leavers}` : "—"}
            sub="hires minus leavers (12m)"
            accent={retention.isReal && retention.hires > retention.leavers ? "green" : undefined}
          />
          <StatCard
            label="Growth rate"
            value={retention.isReal ? `${retention.growthRate >= 0 ? "+" : ""}${retention.growthRate}%` : "—"}
            sub="vs opening headcount"
            accent={retention.growthRate > 0 ? "green" : undefined}
          />
          <StatCard
            label="Hires last 30 days"
            value={String(growth.hiresLast30Days)}
            sub={`${growth.hiresLast90Days} in last 90 days`}
            accent={growth.hiresLast30Days > 0 ? "green" : undefined}
          />
          <StatCard
            label="Departures last 30 days"
            value={String(growth.departuresLast30Days)}
            sub={`${growth.departuresLast90Days} in last 90 days`}
            accent={growth.departuresLast30Days > 0 ? "coral" : undefined}
          />
        </div>

        {/* Flight risk alert */}
        {highFlightRisks.length > 0 && (
          <div className="bg-amber-400/[0.05] border border-amber-400/[0.2] rounded-xl p-5 mb-6">
            <p className="text-sm font-semibold text-amber-400 mb-3">
              {highFlightRisks.length} department{highFlightRisks.length > 1 ? "s" : ""} at elevated flight risk
            </p>
            <div className="space-y-3">
              {highFlightRisks.slice(0, 3).map((risk) => (
                <div key={risk.department} className="flex items-start justify-between gap-4 bg-surface/60 rounded-lg p-3">
                  <div>
                    <p className="text-sm font-medium text-cream">{risk.department} · {risk.headcount} {risk.headcount === 1 ? "person" : "people"}</p>
                    <p className="text-xs text-cream-muted mt-0.5">Avg tenure: {risk.avgTenureMonths} months</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {risk.signals.map((s) => (
                        <span key={s} className="text-[10px] text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded px-1.5 py-0.5">{s}</span>
                      ))}
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${risk.riskLevel === "high" ? "text-coral border-coral/30 bg-coral/10" : "text-amber-400 border-amber-400/30 bg-amber-400/10"}`}>
                    {risk.riskLevel === "high" ? "High risk" : "Medium risk"}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-cream-muted/60 mt-3 italic">
              No employee names are shown. These are department-level signals to help you start the right conversations.
            </p>
          </div>
        )}

        {/* Lifecycle timeline */}
        <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm font-semibold text-cream">Lifecycle timeline</p>
              <p className="text-xs text-cream-muted mt-0.5">All events in the last 90 days</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-cream-muted" />
                <select
                  value={timelineFilter}
                  onChange={(e) => setTimelineFilter(e.target.value)}
                  className="bg-background border border-surface-border rounded-lg px-2 py-1 text-xs text-cream focus:outline-none"
                >
                  <option value="all">All events</option>
                  <option value="hired">Hired</option>
                  <option value="deactivated">Departed</option>
                  <option value="salary_change">Salary change</option>
                  <option value="department_change">Dept. change</option>
                </select>
                <select
                  value={timelineDept}
                  onChange={(e) => setTimelineDept(e.target.value)}
                  className="bg-background border border-surface-border rounded-lg px-2 py-1 text-xs text-cream focus:outline-none"
                >
                  {allDepts.map((d) => (
                    <option key={d} value={d}>{d === "all" ? "All departments" : d}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={exportTimeline}
                className="flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream border border-surface-border rounded-lg px-3 py-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export
              </button>
            </div>
          </div>

          {filteredTimeline.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-cream-muted">No lifecycle events in the last 90 days.</p>
              <p className="text-xs text-cream-muted/60 mt-1">Events are logged automatically when employees are added or their status changes.</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-border">
              {filteredTimeline.slice(0, 50).map((event) => {
                const style = EVENT_COLORS[event.event_type] ?? { dot: "bg-cream-muted", text: "text-cream-muted", label: event.event_type };
                const name = event.employeeFirstName
                  ? `${event.employeeFirstName} ${(event.employeeLastName ?? "").slice(0, 1)}.`
                  : "—";
                return (
                  <div key={event.id} className="flex items-center gap-4 px-5 py-3 hover:bg-surface-hover transition-colors">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`} />
                    <span className="text-xs text-cream-muted w-20 flex-shrink-0">
                      {new Date(event.event_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                    </span>
                    <span className="text-sm text-cream font-medium w-24 flex-shrink-0">{name}</span>
                    <span className={`text-xs font-medium ${style.text} w-28 flex-shrink-0`}>{style.label}</span>
                    <span className="text-xs text-cream-muted flex-1">{event.department ?? "—"}</span>
                    {event.notes && (
                      <span className="text-xs text-cream-muted/60 max-w-[160px] truncate">{event.notes}</span>
                    )}
                  </div>
                );
              })}
              {filteredTimeline.length > 50 && (
                <p className="text-xs text-cream-muted text-center py-3">
                  Showing 50 of {filteredTimeline.length} events — export CSV for full list
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Section 2: Platform usage ── */}
      <section>
        <SectionHeader title="Platform usage" sub="Employee engagement with Paply this month" />
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard label="Total logins this month" value="247" sub="across all users" />
          <StatCard label="Active employees" value={String(employees.length)} sub="using the platform" accent="green" />
          <StatCard label="App adoption rate" value={employees.length > 0 ? "78%" : "0%"} sub="of workforce" accent="coral" />
          <StatCard label="Avg. sessions/user" value="4.2" sub="per month" />
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <p className="text-sm font-semibold text-cream mb-4">Most used features</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={featureUsage} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" vertical={false} />
              <XAxis dataKey="feature" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="clicks" fill="#FF4D3D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── Section 3: Payroll analytics ── */}
      <section>
        <SectionHeader title="Payroll analytics" sub="Cost trends and salary data from your employees table" />
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard label="Monthly payroll cost" value={formatCurrency(totalMonthlyPayroll)} sub="gross salaries" accent="coral" />
          <StatCard label="Monthly employer NI" value={formatCurrency(totalMonthlyEmployerNI)} sub="additional cost" />
          <StatCard label="Employees on payroll" value={String(employees.length)} sub="active headcount" accent="green" />
          <StatCard label="Payroll runs" value={String(snapshots.length)} sub="completed" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface border border-surface-border rounded-xl p-5">
            <p className="text-sm font-semibold text-cream mb-4">Average salary by department</p>
            {deptData.length === 0 ? (
              <p className="text-sm text-cream-muted text-center py-8">Add employees with departments to see this chart.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptData} layout="vertical" barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v: number) => `£${(v / 1000).toFixed(0)}k`} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="dept" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="avgSalary" fill="#00E27A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="bg-surface border border-surface-border rounded-xl p-5">
            <p className="text-sm font-semibold text-cream mb-4">Employer NI cost trend</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={niTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" />
                <XAxis dataKey="month" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => `£${(v / 1000).toFixed(1)}k`} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                <Line type="monotone" dataKey="ni" stroke="#FF4D3D" strokeWidth={2} dot={{ fill: "#FF4D3D", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ── Section 4: Benefits analytics ── */}
      <section>
        <SectionHeader title="Benefits analytics" sub="Uptake and value across enrolled benefits" />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Benefits uptake rate" value="73%" sub="of eligible employees" accent="green" />
          <StatCard label="Avg benefit value" value="£1,847" sub="per employee per year" />
          <StatCard label="Most popular" value="Pension" sub="92% enrolled" accent="coral" />
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <p className="text-sm font-semibold text-cream mb-4">Benefit uptake by type (%)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={benefitsUptake} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" vertical={false} />
              <XAxis dataKey="benefit" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${v}%`} />
              <Bar dataKey="uptake" fill="#00E27A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── Section 5: Happiness analytics ── */}
      <section>
        <SectionHeader title="Happiness analytics" sub="Employee wellbeing pulse survey results" />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Latest score" value="81/100" accent="green" sub="↑ 3pts from last month" />
          <StatCard label="Response rate" value="84%" sub="of employees surveyed" />
          <StatCard label="Top concern" value="Workload" sub="mentioned by 34% of respondents" accent="coral" />
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <p className="text-sm font-semibold text-cream mb-4">Happiness score trend (6 months)</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={happinessTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" />
              <XAxis dataKey="month" tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#9A9891", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="score" stroke="#00E27A" strokeWidth={2.5} dot={{ fill: "#00E27A", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── Section 6: EWA ── */}
      <section>
        <SectionHeader title="Earned wage access" sub="Monthly drawdown and usage patterns" />
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Total drawn this month" value="£0" sub="across all employees" accent="coral" />
          <StatCard label="Employees using EWA" value="0" sub={`of ${employees.length} eligible`} />
          <StatCard label="Avg draw per use" value="£0" sub="when used" accent="green" />
        </div>
      </section>
    </div>
  );
}
