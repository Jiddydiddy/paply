"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import { calculateEmployerNI } from "@/lib/utils";
import { calcPeopleCost, fmtGBP } from "@/lib/peopleCostCalc";
import { useRef } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface EmployeeData {
  id: string;
  gross_salary: number;
  department: string | null;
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

interface Props {
  employees: EmployeeData[];
  snapshots: SnapshotData[];
  orgName: string;
  orgIndustry?: string;
  orgRegion?: string;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: "coral" | "green";
}) {
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-5">
      <p className="text-xs text-cream-muted uppercase tracking-wider mb-2">
        {label}
      </p>
      <p
        className={`text-2xl font-bold ${
          accent === "coral"
            ? "text-coral"
            : accent === "green"
            ? "text-green"
            : "text-cream"
        }`}
      >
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

// ---------------------------------------------------------------------------
// Tooltip style constant
// ---------------------------------------------------------------------------

const tooltipStyle = {
  backgroundColor: "#111418",
  border: "1px solid #1E2530",
  borderRadius: "8px",
  color: "#F4F3EF",
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ReportsClient({ employees, snapshots, orgName, orgIndustry = "professional", orgRegion = "london" }: Props) {
  const reportCardRef = useRef<HTMLDivElement>(null);
  // People cost calculations
  const headcount = employees.length;
  const avgSalary = headcount > 0
    ? employees.reduce((s, e) => s + e.gross_salary, 0) / headcount
    : 35000;

  const roiCalc = calcPeopleCost({ industry: orgIndustry, region: orgRegion, headcount, avgSalary });

  // ROI metrics from snapshot history
  const totalNIIdentified = snapshots.reduce((s, snap) => s + (snap.ni_saving_estimate ?? 0), 0);
  const payRunsCompleted = snapshots.length;
  const timeSavedHours = (headcount * 20 * payRunsCompleted) / 60;
  const estimatedSubCost = headcount * 5 * payRunsCompleted; // £5/emp/month placeholder
  const platformROI = estimatedSubCost > 0
    ? Math.max(1, Math.round((roiCalc.niSavingOpportunity + roiCalc.turnoverCost * 0.1) / estimatedSubCost))
    : null;

  // Trend data (6-month rolling)
  const trendData = snapshots.slice(-6).map((s) => ({
    month: new Date(s.snapshot_date).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
    people_cost: s.total_people_cost ?? 0,
    turnover: s.turnover_cost_estimate ?? 0,
    ni_saving: s.ni_saving_estimate ?? 0,
  }));

  // Recommendation logic
  let recommendation = "";
  if (roiCalc.turnoverRate > 30) {
    recommendation = `Consider a salary review — your ${orgIndustry} turnover rate is ${roiCalc.turnoverRate}%, costing you ~${fmtGBP(roiCalc.turnoverCost)}/yr in churn.`;
  } else if (roiCalc.niSavingOpportunity > 1000) {
    recommendation = `Only an estimated 30% of your team use salary sacrifice — increasing to 50% saves an additional ${fmtGBP(roiCalc.niSavingOpportunity * 0.4)}.`;
  } else {
    recommendation = `Send a pulse survey this week to measure team sentiment and identify retention risks early.`;
  }

  // Current month label
  const currentMonth = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const prevMonthCost = snapshots.length >= 2 ? snapshots[snapshots.length - 2].total_people_cost ?? 0 : 0;
  const thisMonthCost = snapshots.length >= 1 ? snapshots[snapshots.length - 1].total_people_cost ?? roiCalc.totalPeopleCost : roiCalc.totalPeopleCost;
  const costDelta = prevMonthCost > 0 ? ((thisMonthCost - prevMonthCost) / prevMonthCost) * 100 : 0;

  // Computed values (existing)
  const totalMonthlyPayroll = employees.reduce(
    (s, e) => s + e.gross_salary / 12,
    0
  );
  const totalMonthlyEmployerNI = employees.reduce(
    (s, e) => s + calculateEmployerNI(e.gross_salary) / 12,
    0
  );

  // Dept breakdown
  const deptMap: Record<string, { total: number; count: number }> = {};
  employees.forEach((e) => {
    const d = e.department ?? "Other";
    deptMap[d] = deptMap[d] ?? { total: 0, count: 0 };
    deptMap[d].total += e.gross_salary;
    deptMap[d].count += 1;
  });
  const deptData = Object.entries(deptMap)
    .map(([dept, v]) => ({
      dept,
      avgSalary: v.total / v.count,
      count: v.count,
    }))
    .sort((a, b) => b.avgSalary - a.avgSalary);

  // NI trend from snapshots or mock
  const niTrend =
    snapshots.length >= 2
      ? snapshots.map((s) => ({
          month: new Date(s.snapshot_date).toLocaleDateString("en-GB", {
            month: "short",
          }),
          ni: s.total_people_cost - s.total_payroll_cost,
        }))
      : [
          { month: "Oct", ni: 2100 },
          { month: "Nov", ni: 2200 },
          { month: "Dec", ni: 2180 },
          { month: "Jan", ni: 2300 },
          { month: "Feb", ni: 2250 },
          { month: "Mar", ni: 2400 },
        ];

  // Happiness trend (mock)
  const happinessTrend = [
    { month: "Oct", score: 72 },
    { month: "Nov", score: 75 },
    { month: "Dec", score: 68 },
    { month: "Jan", score: 74 },
    { month: "Feb", score: 78 },
    { month: "Mar", score: 81 },
  ];

  // Feature usage (mock)
  const featureUsage = [
    { feature: "Dashboard", clicks: 342 },
    { feature: "Employees", clicks: 289 },
    { feature: "Payroll", clicks: 156 },
    { feature: "Benefits", clicks: 134 },
    { feature: "Surveys", clicks: 98 },
    { feature: "Reports", clicks: 67 },
  ];

  // Benefits uptake (mock)
  const benefitsUptake = [
    { benefit: "Pension", uptake: 92 },
    { benefit: "Healthcare", uptake: 67 },
    { benefit: "Cycle to Work", uptake: 28 },
    { benefit: "Gym", uptake: 41 },
    { benefit: "EAP", uptake: 15 },
  ];

  const printReport = () => {
    if (!reportCardRef.current) return;
    const content = reportCardRef.current.innerHTML;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Paply Monthly Report — ${currentMonth}</title><style>body{font-family:sans-serif;padding:32px;color:#111;background:#fff}h2{margin-bottom:4px}p{margin:2px 0;font-size:14px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}.card{border:1px solid #eee;border-radius:8px;padding:12px}.label{font-size:10px;color:#777;text-transform:uppercase}.value{font-size:20px;font-weight:700;margin:4px 0}.rec{background:#fff8f8;border:1px solid #fce;border-radius:8px;padding:12px;margin-top:12px;font-size:13px}</style></head><body>${content}</body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-cream">Reports</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Analytics and insights for {orgName}
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Section 0 — People Cost ROI                                          */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="People Cost ROI"
          sub="The value Paply has surfaced since you joined"
        />

        {/* Headline metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Total value identified"
            value={fmtGBP(totalNIIdentified || roiCalc.niSavingOpportunity)}
            sub="NI savings opportunity"
            accent="green"
          />
          <StatCard
            label="Turnover cost modelled"
            value={fmtGBP(roiCalc.turnoverCost)}
            sub="annual risk identified"
            accent="coral"
          />
          <StatCard
            label="Time saved on admin"
            value={`${timeSavedHours > 0 ? timeSavedHours.toFixed(0) : "—"} hrs`}
            sub={`${payRunsCompleted} pay runs × ${headcount} employees`}
          />
          <StatCard
            label="Platform ROI"
            value={platformROI ? `${platformROI}x` : "—"}
            sub="value vs subscription cost"
            accent="green"
          />
        </div>

        {/* 6-month trend chart */}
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

        {/* Monthly report card */}
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm font-semibold text-cream">Monthly report card</p>
            <button
              onClick={printReport}
              className="flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream border border-surface-border rounded-lg px-3 py-1.5 transition-colors"
            >
              Download monthly report
            </button>
          </div>
          <div ref={reportCardRef}>
            <h2 className="text-lg font-bold text-cream font-display">{orgName}</h2>
            <p className="text-xs text-cream-muted mb-4">{currentMonth}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[
                { label: "Total people cost", value: fmtGBP(thisMonthCost), color: "text-coral" },
                {
                  label: "vs last month",
                  value: prevMonthCost > 0 ? `${costDelta >= 0 ? "+" : ""}${costDelta.toFixed(1)}%` : "—",
                  color: costDelta > 0 ? "text-coral" : "text-green",
                },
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

      {/* ------------------------------------------------------------------ */}
      {/* Section 1 — Platform usage                                           */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="Platform usage"
          sub="Employee engagement with Paply this month"
        />
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Total logins this month"
            value="247"
            sub="across all users"
          />
          <StatCard
            label="Active employees"
            value={String(employees.length)}
            sub="using the platform"
            accent="green"
          />
          <StatCard
            label="App adoption rate"
            value={employees.length > 0 ? "78%" : "0%"}
            sub="of workforce"
            accent="coral"
          />
          <StatCard label="Avg. sessions/user" value="4.2" sub="per month" />
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <p className="text-sm font-semibold text-cream mb-4">
            Most used features
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={featureUsage} barSize={32}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1E2530"
                vertical={false}
              />
              <XAxis
                dataKey="feature"
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="clicks" fill="#FF4D3D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section 2 — Payroll analytics                                        */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="Payroll analytics"
          sub="Cost trends and salary data from your employees table"
        />
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Monthly payroll cost"
            value={formatCurrency(totalMonthlyPayroll)}
            sub="gross salaries"
            accent="coral"
          />
          <StatCard
            label="Monthly employer NI"
            value={formatCurrency(totalMonthlyEmployerNI)}
            sub="additional cost"
          />
          <StatCard
            label="Employees on payroll"
            value={String(employees.length)}
            sub="active headcount"
            accent="green"
          />
          <StatCard
            label="Payroll runs"
            value={String(snapshots.length)}
            sub="completed"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* Avg salary by dept */}
          <div className="bg-surface border border-surface-border rounded-xl p-5">
            <p className="text-sm font-semibold text-cream mb-4">
              Average salary by department
            </p>
            {deptData.length === 0 ? (
              <p className="text-sm text-cream-muted text-center py-8">
                Add employees with departments to see this chart.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptData} layout="vertical" barSize={20}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1E2530"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(v: number) =>
                      `£${(v / 1000).toFixed(0)}k`
                    }
                    tick={{ fill: "#9A9891", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="dept"
                    tick={{ fill: "#9A9891", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                  <Bar
                    dataKey="avgSalary"
                    fill="#00E27A"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* NI cost trend */}
          <div className="bg-surface border border-surface-border rounded-xl p-5">
            <p className="text-sm font-semibold text-cream mb-4">
              Employer NI cost trend
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={niTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#9A9891", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) =>
                    `£${(v / 1000).toFixed(1)}k`
                  }
                  tick={{ fill: "#9A9891", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number) => formatCurrency(v)}
                />
                <Line
                  type="monotone"
                  dataKey="ni"
                  stroke="#FF4D3D"
                  strokeWidth={2}
                  dot={{ fill: "#FF4D3D", r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section 3 — Benefits analytics                                       */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="Benefits analytics"
          sub="Uptake and value across enrolled benefits"
        />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard
            label="Benefits uptake rate"
            value="73%"
            sub="of eligible employees"
            accent="green"
          />
          <StatCard
            label="Avg benefit value"
            value="£1,847"
            sub="per employee per year"
          />
          <StatCard
            label="Most popular"
            value="Pension"
            sub="92% enrolled"
            accent="coral"
          />
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <p className="text-sm font-semibold text-cream mb-4">
            Benefit uptake by type (%)
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={benefitsUptake} barSize={40}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1E2530"
                vertical={false}
              />
              <XAxis
                dataKey="benefit"
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v: number) => `${v}%`}
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v: number) => `${v}%`}
              />
              <Bar dataKey="uptake" fill="#00E27A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section 4 — Happiness analytics                                      */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="Happiness analytics"
          sub="Employee wellbeing pulse survey results"
        />
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard
            label="Latest score"
            value="81/100"
            accent="green"
            sub="↑ 3pts from last month"
          />
          <StatCard
            label="Response rate"
            value="84%"
            sub="of employees surveyed"
          />
          <StatCard
            label="Top concern"
            value="Workload"
            sub="mentioned by 34% of respondents"
            accent="coral"
          />
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-5">
          <p className="text-sm font-semibold text-cream mb-4">
            Happiness score trend (6 months)
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={happinessTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2530" />
              <XAxis
                dataKey="month"
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#00E27A"
                strokeWidth={2.5}
                dot={{ fill: "#00E27A", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section 5 — EWA                                                      */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <SectionHeader
          title="Earned wage access"
          sub="Monthly drawdown and usage patterns"
        />
        <div className="grid grid-cols-3 gap-4">
          <StatCard
            label="Total drawn this month"
            value="£0"
            sub="across all employees"
            accent="coral"
          />
          <StatCard
            label="Employees using EWA"
            value="0"
            sub={`of ${employees.length} eligible`}
          />
          <StatCard
            label="Avg draw per use"
            value="£0"
            sub="when used"
            accent="green"
          />
        </div>
      </section>
    </div>
  );
}
