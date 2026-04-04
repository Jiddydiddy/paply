"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { UK_SALARY_BENCHMARKS } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DeptData {
  department: string;
  avg_salary: number;
  headcount: number;
}

type RiskLevel = "Retention Risk" | "Watch" | "Competitive" | "Above Market";

interface BenchmarkRow extends DeptData {
  market_median: number;
  network_median: number | null;
  network_count: number;
  diff_amount: number;
  diff_pct: number;
  risk: RiskLevel;
}

interface SalaryBenchmarkingProps {
  departments: DeptData[];
  /** Paply network median salary + contributor count, if available */
  networkBenchmark?: { median: number; count: number } | null;
}

// ─── Example data ─────────────────────────────────────────────────────────────

const EXAMPLE_DEPARTMENTS: (DeptData & { market_median: number })[] = [
  { department: "Engineering",     avg_salary: 52000, headcount: 4, market_median: 58000 },
  { department: "Marketing",       avg_salary: 38000, headcount: 3, market_median: 36000 },
  { department: "Sales",           avg_salary: 35000, headcount: 5, market_median: 42000 },
  { department: "Operations",      avg_salary: 32000, headcount: 6, market_median: 31000 },
  { department: "Customer Success", avg_salary: 28000, headcount: 4, market_median: 30000 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRisk(diffPct: number): RiskLevel {
  if (diffPct < -10) return "Retention Risk";
  if (diffPct < -5)  return "Watch";
  if (diffPct <= 5)  return "Competitive";
  return "Above Market";
}

function buildRows(
  depts: DeptData[],
  getMedian: (dept: string) => number,
  networkBenchmark?: { median: number; count: number } | null,
): BenchmarkRow[] {
  return depts.map((dept) => {
    const market_median = getMedian(dept.department);
    const diff_amount = dept.avg_salary - market_median;
    const diff_pct = (diff_amount / market_median) * 100;
    return {
      ...dept,
      market_median,
      network_median: networkBenchmark?.median ?? null,
      network_count: networkBenchmark?.count ?? 0,
      diff_amount,
      diff_pct,
      risk: getRisk(diff_pct),
    };
  });
}

// ─── Filter select ────────────────────────────────────────────────────────────

function FilterSelect({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-cream-muted">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface border border-surface-border rounded-lg px-3 py-1.5 text-sm text-cream outline-none focus:border-coral/40"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

// ─── Risk badge ───────────────────────────────────────────────────────────────

function RiskBadge({ risk }: { risk: RiskLevel }) {
  if (risk === "Retention Risk") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-coral-dim text-coral border border-coral/20">
        <AlertTriangle size={11} />
        Retention Risk
      </span>
    );
  }
  const variants: Record<Exclude<RiskLevel, "Retention Risk">, "yellow" | "green" | "blue"> = {
    Watch: "yellow", Competitive: "green", "Above Market": "blue",
  };
  return <Badge variant={variants[risk]}>{risk}</Badge>;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SalaryBenchmarking({ departments, networkBenchmark }: SalaryBenchmarkingProps) {
  const [industry, setIndustry] = useState("Professional Services");
  const [seniority, setSeniority] = useState("All levels");
  const [period, setPeriod] = useState("Current year");

  const isExample = departments.length === 0;

  const rows: BenchmarkRow[] = isExample
    ? EXAMPLE_DEPARTMENTS.map((d) => {
        const diff_amount = d.avg_salary - d.market_median;
        const diff_pct = (diff_amount / d.market_median) * 100;
        return { ...d, network_median: null, network_count: 0, diff_amount, diff_pct, risk: getRisk(diff_pct) };
      })
    : buildRows(
        departments,
        (dept) => {
          const b = UK_SALARY_BENCHMARKS.find((b) => b.department.toLowerCase() === dept.toLowerCase());
          return b?.market_median ?? 45000;
        },
        networkBenchmark,
      );

  const showNetworkCol = !isExample && networkBenchmark != null;

  return (
    <Card noPadding>
      <div className="px-6 pt-6 pb-4">
        <CardHeader className="mb-4">
          <div className="flex items-center gap-3">
            <CardTitle>Salary benchmarking</CardTitle>
            {isExample && <Badge variant="muted">Example data</Badge>}
          </div>
          <span className="text-xs text-cream-muted">vs UK market median</span>
        </CardHeader>

        <div className="flex gap-4 flex-wrap">
          <FilterSelect
            label="Industry"
            options={["Professional Services", "Tech", "Hospitality", "Retail", "Construction", "Healthcare"]}
            value={industry}
            onChange={setIndustry}
          />
          <FilterSelect
            label="Role / seniority"
            options={["All levels", "Junior", "Mid", "Senior", "Lead", "Director"]}
            value={seniority}
            onChange={setSeniority}
          />
          <FilterSelect
            label="Time period"
            options={["Current year", "3 years", "5 years", "10 years"]}
            value={period}
            onChange={setPeriod}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-t border-surface-border">
              {["Department", "Your avg.", "Market median", ...(showNetworkCol ? [`Paply network — ${networkBenchmark!.count} co.`] : []), "Difference", "Risk"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <>
                <tr
                  key={row.department}
                  className="border-t border-surface-border hover:bg-surface-hover transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div>
                      <p className="font-medium text-cream">{row.department}</p>
                      <p className="text-xs text-cream-muted">
                        {row.headcount} {row.headcount === 1 ? "person" : "people"}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-cream">
                    {formatCurrency(row.avg_salary)}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-cream-muted">
                    {formatCurrency(row.market_median)}
                  </td>
                  {showNetworkCol && (
                    <td className="px-6 py-3.5 font-mono text-cream-muted">
                      {row.network_median != null ? (
                        <span className={row.avg_salary >= row.network_median ? "text-green" : "text-coral"}>
                          {formatCurrency(row.network_median)}
                        </span>
                      ) : (
                        <span className="text-cream-muted/50">—</span>
                      )}
                    </td>
                  )}
                  <td className="px-6 py-3.5">
                    <span className={`font-mono text-sm ${row.diff_amount > 0 ? "text-green" : row.diff_amount < 0 ? "text-coral" : "text-cream-muted"}`}>
                      {row.diff_amount >= 0 ? "+" : ""}
                      {formatCurrency(row.diff_amount)}
                      <span className="text-xs ml-1 opacity-70">
                        ({row.diff_pct >= 0 ? "+" : ""}{row.diff_pct.toFixed(1)}%)
                      </span>
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <RiskBadge risk={row.risk} />
                  </td>
                </tr>
                <tr key={`${row.department}-hint`} className="border-t-0">
                  <td colSpan={showNetworkCol ? 6 : 5} className="px-6 pb-3 pt-0">
                    <p className="text-xs text-cream-muted/60 italic">
                      When posting a new {row.department} role, the market rate is{" "}
                      {formatCurrency(row.market_median)}. Posting below this may reduce application quality.
                    </p>
                  </td>
                </tr>
              </>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 bg-surface-hover rounded-b-xl border-t border-surface-border">
        <p className="text-xs text-cream-muted">
          Market medians sourced from UK salary surveys. &ldquo;Competitive&rdquo; = within 5% of median.
          &ldquo;Retention Risk&rdquo; = more than 10% below market.{" "}
          {showNetworkCol
            ? <span className="text-green">Paply network data shown from {networkBenchmark!.count} peer companies in your sector.</span>
            : <span className="text-coral">Upgrade to Scale</span>}{" "}
          {!showNetworkCol && "for live benchmarking data."}
        </p>
      </div>
    </Card>
  );
}
