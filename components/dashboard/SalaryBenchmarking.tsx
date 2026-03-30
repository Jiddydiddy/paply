import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { UK_SALARY_BENCHMARKS } from "@/types";

interface DeptData {
  department: string;
  avg_salary: number;
  headcount: number;
}

interface BenchmarkRow extends DeptData {
  market_median: number;
  diff_amount: number;
  diff_pct: number;
  status: "Competitive" | "Below Market" | "Above Market";
}

interface SalaryBenchmarkingProps {
  departments: DeptData[];
}

function getStatus(diffPct: number): BenchmarkRow["status"] {
  if (diffPct < -5) return "Below Market";
  if (diffPct > 5) return "Above Market";
  return "Competitive";
}

export default function SalaryBenchmarking({ departments }: SalaryBenchmarkingProps) {
  const rows: BenchmarkRow[] = departments.map((dept) => {
    const benchmark = UK_SALARY_BENCHMARKS.find(
      (b) => b.department.toLowerCase() === dept.department?.toLowerCase()
    );
    const market_median = benchmark?.market_median ?? 45000;
    const diff_amount = dept.avg_salary - market_median;
    const diff_pct = (diff_amount / market_median) * 100;
    return {
      ...dept,
      market_median,
      diff_amount,
      diff_pct,
      status: getStatus(diff_pct),
    };
  });

  return (
    <Card noPadding>
      <div className="px-6 pt-6 pb-4">
        <CardHeader className="mb-0">
          <CardTitle>Salary benchmarking</CardTitle>
          <span className="text-xs text-cream-muted">vs UK market median</span>
        </CardHeader>
      </div>

      {rows.length === 0 ? (
        <div className="px-6 pb-6 text-sm text-cream-muted">
          No department data yet. Add employees with department info to see benchmarks.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-t border-surface-border">
                {["Department", "Your avg.", "Market median", "Difference", "Status"].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.department}
                  className="border-t border-surface-border hover:bg-surface-hover transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div>
                      <p className="font-medium text-cream">{row.department}</p>
                      <p className="text-xs text-cream-muted">{row.headcount} {row.headcount === 1 ? "person" : "people"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-cream">
                    {formatCurrency(row.avg_salary)}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-cream-muted">
                    {formatCurrency(row.market_median)}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`font-mono text-sm ${
                        row.diff_amount > 0 ? "text-green" : row.diff_amount < 0 ? "text-coral" : "text-cream-muted"
                      }`}
                    >
                      {row.diff_amount >= 0 ? "+" : ""}
                      {formatCurrency(row.diff_amount)}
                      <span className="text-xs ml-1 opacity-70">
                        ({row.diff_pct >= 0 ? "+" : ""}
                        {row.diff_pct.toFixed(1)}%)
                      </span>
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge
                      variant={
                        row.status === "Competitive"
                          ? "green"
                          : row.status === "Below Market"
                          ? "yellow"
                          : "blue"
                      }
                    >
                      {row.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="px-6 py-3 bg-surface-hover rounded-b-xl border-t border-surface-border">
        <p className="text-xs text-cream-muted">
          Market medians sourced from UK salary surveys. &ldquo;Competitive&rdquo; = within 5% of median.{" "}
          <span className="text-coral">Upgrade to Scale</span> for live benchmarking data.
        </p>
      </div>
    </Card>
  );
}
