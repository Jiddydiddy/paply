"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

export interface PayrollReportEmployee {
  id: string;
  name: string;
  department: string | null;
  status: string;
  gross_monthly: number;
  employee_pension: number;
  employer_pension: number;
  employer_ni: number;
  salary_sacrifice: boolean;
}

export interface PayrollReportChange {
  id: string;
  employee_name: string;
  change_type:
    | "pension_change"
    | "ewa_deduction"
    | "salary_change"
    | "starter"
    | "leaver";
  effective_date: string;
  previous_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  notes: string | null;
}

interface Summary {
  active_headcount: number;
  total_monthly_gross: number;
  total_monthly_employer_ni: number;
  total_monthly_employee_pension: number;
  total_monthly_employer_pension: number;
  pending_changes: number;
}

interface Props {
  orgName: string;
  pensionProvider: string | null;
  employees: PayrollReportEmployee[];
  changes: PayrollReportChange[];
  summary: Summary;
}

export default function PayrollReportClient({
  orgName,
  pensionProvider,
  employees,
  changes,
  summary,
}: Props) {
  const [confirmed, setConfirmed] = useState({
    figures: false,
    pensionReport: false,
    hmrc: false,
    payslips: false,
  });
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  const pensionChanges = changes.filter((c) => c.change_type === "pension_change");
  const ewaDeductions = changes.filter((c) => c.change_type === "ewa_deduction");
  const salaryChanges = changes.filter((c) => c.change_type === "salary_change");
  const starters = changes.filter((c) => c.change_type === "starter");
  const leavers = changes.filter((c) => c.change_type === "leaver");

  async function confirmFigures() {
    setConfirming(true);
    setError("");
    try {
      const res = await fetch("/api/admin/payroll-report/confirm", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to confirm.");
        return;
      }
      setConfirmed((c) => ({ ...c, figures: true }));
    } catch {
      setError("Network error.");
    } finally {
      setConfirming(false);
    }
  }

  const totalEWADeductions = ewaDeductions.reduce(
    (sum, c) => sum + Number((c.new_value?.total_deduction as number) ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-cream">Payroll report</h1>
        <p className="text-sm text-cream-muted mt-1">
          {orgName} · {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* 1. Summary */}
      <Section title="1. Summary">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Metric label="Active headcount" value={String(summary.active_headcount)} />
          <Metric label="Gross payroll" value={formatCurrency(summary.total_monthly_gross)} />
          <Metric label="Employer NI" value={formatCurrency(summary.total_monthly_employer_ni)} />
          <Metric label="Pending changes" value={String(summary.pending_changes)} />
        </div>
      </Section>

      {/* 2. Salary changes */}
      <Section
        title="2. Salary changes"
        empty={salaryChanges.length === 0 ? "No salary changes this period." : undefined}
      >
        {salaryChanges.map((c) => (
          <ChangeRow key={c.id} change={c} />
        ))}
      </Section>

      {/* 3. Pension changes */}
      <Section
        title="3. Pension changes"
        headerRight={
          pensionChanges.length > 0 ? (
            <Link
              href="/payroll/pension-report"
              className="text-xs text-coral font-semibold hover:underline"
            >
              View pension provider report →
            </Link>
          ) : null
        }
        empty={pensionChanges.length === 0 ? "No pension changes this period." : undefined}
      >
        {pensionChanges.length > 0 && (
          <p className="text-xs text-cream-muted mb-3">
            <strong className="text-cream">{pensionChanges.length}</strong> pension contribution
            change{pensionChanges.length === 1 ? "" : "s"} this period.
          </p>
        )}
        {pensionChanges.map((c) => (
          <ChangeRow key={c.id} change={c} />
        ))}
      </Section>

      {/* 4. EWA deductions */}
      <Section
        title="4. Earned wage access deductions"
        empty={ewaDeductions.length === 0 ? "No EWA deductions this period." : undefined}
      >
        {ewaDeductions.length > 0 && (
          <p className="text-xs text-cream-muted mb-3">
            Total deduction from payslips: <span className="text-cream font-mono font-semibold">{formatCurrency(totalEWADeductions)}</span>
          </p>
        )}
        {ewaDeductions.map((c) => (
          <ChangeRow key={c.id} change={c} />
        ))}
      </Section>

      {/* 5. Starters */}
      <Section
        title="5. Starters"
        empty={starters.length === 0 ? "No new starters this period." : undefined}
      >
        {starters.map((c) => (
          <ChangeRow key={c.id} change={c} />
        ))}
      </Section>

      {/* 6. Leavers */}
      <Section
        title="6. Leavers"
        empty={leavers.length === 0 ? "No leavers this period." : undefined}
      >
        {leavers.map((c) => (
          <ChangeRow key={c.id} change={c} />
        ))}
      </Section>

      {/* 7. Full payroll table */}
      <Section title="7. Full payroll">
        <Card noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Employee", "Department", "Gross", "Emp pension", "Er pension", "Er NI", "SS"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.id} className="border-b border-surface-border/50 last:border-0">
                    <td className="px-5 py-3 text-sm text-cream">{e.name}</td>
                    <td className="px-5 py-3 text-xs text-cream-muted">{e.department ?? "—"}</td>
                    <td className="px-5 py-3 text-sm font-mono text-cream">{formatCurrency(e.gross_monthly)}</td>
                    <td className="px-5 py-3 text-sm font-mono text-cream-muted">{formatCurrency(e.employee_pension)}</td>
                    <td className="px-5 py-3 text-sm font-mono text-cream-muted">{formatCurrency(e.employer_pension)}</td>
                    <td className="px-5 py-3 text-sm font-mono text-cream-muted">{formatCurrency(e.employer_ni)}</td>
                    <td className="px-5 py-3">{e.salary_sacrifice ? <Badge variant="green">Yes</Badge> : <Badge variant="default">No</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Section>

      {/* 8. Confirmation checklist */}
      <Section title="8. Confirmation checklist">
        <div className="space-y-3">
          <ChecklistItem
            label="Payroll figures confirmed"
            checked={confirmed.figures}
            action={
              !confirmed.figures ? (
                <button
                  onClick={confirmFigures}
                  disabled={confirming}
                  className="bg-coral text-white px-3 py-1 rounded text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {confirming ? "…" : "Confirm"}
                </button>
              ) : (
                <Badge variant="green">Done</Badge>
              )
            }
          />
          <ChecklistItem
            label={`Pension provider report sent${pensionProvider ? ` to ${pensionProvider}` : ""}`}
            checked={confirmed.pensionReport}
            action={
              <div className="flex items-center gap-2">
                <Link
                  href="/payroll/pension-report"
                  className="text-xs text-coral font-semibold hover:underline"
                >
                  Download report →
                </Link>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={confirmed.pensionReport}
                    onChange={(e) => setConfirmed((c) => ({ ...c, pensionReport: e.target.checked }))}
                    className="accent-coral"
                  />
                </label>
              </div>
            }
          />
          <ChecklistItem
            label="HMRC payment scheduled"
            checked={confirmed.hmrc}
            action={
              <input
                type="checkbox"
                checked={confirmed.hmrc}
                onChange={(e) => setConfirmed((c) => ({ ...c, hmrc: e.target.checked }))}
                className="accent-coral"
              />
            }
          />
          <ChecklistItem
            label="Employee payslips to be issued"
            checked={confirmed.payslips}
            action={
              <input
                type="checkbox"
                checked={confirmed.payslips}
                onChange={(e) => setConfirmed((c) => ({ ...c, payslips: e.target.checked }))}
                className="accent-coral"
              />
            }
          />
        </div>
      </Section>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────

function Section({
  title,
  children,
  empty,
  headerRight,
}: {
  title: string;
  children: React.ReactNode;
  empty?: string;
  headerRight?: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-cream">{title}</h2>
        {headerRight}
      </div>
      {empty ? (
        <Card>
          <p className="text-sm text-cream-muted">{empty}</p>
        </Card>
      ) : (
        <div className="space-y-2">{children}</div>
      )}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-4">
      <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">{label}</p>
      <p className="text-lg font-semibold text-cream font-mono">{value}</p>
    </div>
  );
}

function ChangeRow({ change }: { change: PayrollReportChange }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-cream">{change.employee_name}</p>
          <p className="text-xs text-cream-muted mt-0.5">{change.notes}</p>
        </div>
        <p className="text-xs text-cream-muted flex-shrink-0">{change.effective_date}</p>
      </div>
    </Card>
  );
}

function ChecklistItem({
  label,
  checked,
  action,
}: {
  label: string;
  checked: boolean;
  action: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 bg-surface border border-surface-border rounded-xl px-4 py-3">
      <span className={`text-sm ${checked ? "text-cream line-through opacity-60" : "text-cream"}`}>
        {label}
      </span>
      <div className="flex-shrink-0">{action}</div>
    </div>
  );
}
