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
}

interface Props {
  employees: EmployeeData[];
  snapshots: SnapshotData[];
  orgName: string;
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

export default function ReportsClient({ employees, snapshots, orgName }: Props) {
  // Computed values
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

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-cream">Reports</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Analytics and insights for {orgName}
        </p>
      </div>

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
