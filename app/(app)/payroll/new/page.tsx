"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import {
  formatCurrency,
  formatCurrencyFull,
  calculateEmployerNI,
} from "@/lib/utils";
import type { Employee } from "@/types";

interface PayrollLine {
  employee: Employee;
  gross_pay: number;
  additions: number;
  deductions: number;
  employer_ni: number;
  employee_ni: number;
  pension: number;
  net_pay: number;
}

type Step = 1 | 2 | 3;

function calculateEmployeeNI(grossPay: number): number {
  // Employee NI: 8% on earnings between £1,048/month and £4,189/month
  const lowerThreshold = 1048;
  const upperThreshold = 4189;
  if (grossPay <= lowerThreshold) return 0;
  const applicable = Math.min(grossPay, upperThreshold) - lowerThreshold;
  return applicable * 0.08;
}

function calculatePension(grossPay: number): number {
  // Auto-enrolment: 3% employer contribution on qualifying earnings (band: £520–£4,189/month)
  const lower = 520;
  const upper = 4189;
  if (grossPay <= lower) return 0;
  return (Math.min(grossPay, upper) - lower) * 0.03;
}

function buildPayrollLine(emp: Employee, overrides: { additions?: number; deductions?: number } = {}): PayrollLine {
  const monthly_gross = emp.gross_salary / 12;
  const additions = overrides.additions ?? 0;
  const deductions = overrides.deductions ?? 0;
  const gross_pay = monthly_gross + additions - deductions;
  const employer_ni = calculateEmployerNI(emp.gross_salary) / 12;
  const employee_ni = calculateEmployeeNI(monthly_gross);
  const pension = calculatePension(monthly_gross);
  const net_pay = gross_pay - employee_ni - pension;

  return {
    employee: emp,
    gross_pay,
    additions,
    deductions,
    employer_ni,
    employee_ni,
    pension,
    net_pay,
  };
}

export default function PayrollNewPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [overrides, setOverrides] = useState<Record<string, { additions: number; deductions: number }>>({});
  const [lines, setLines] = useState<PayrollLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [payDate] = useState(() => {
    const d = new Date();
    d.setDate(28);
    return d.toISOString().split("T")[0];
  });

  useEffect(() => {
    fetch("/api/employees")
      .then((r) => r.json())
      .then((data) => {
        setEmployees(data.employees ?? []);
        setFetching(false);
      })
      .catch(() => setFetching(false));
  }, []);

  const computedLines = employees.map((emp) =>
    buildPayrollLine(emp, overrides[emp.id])
  );

  const totals = computedLines.reduce(
    (acc, l) => ({
      gross_pay: acc.gross_pay + l.gross_pay,
      employer_ni: acc.employer_ni + l.employer_ni,
      employee_ni: acc.employee_ni + l.employee_ni,
      pension: acc.pension + l.pension,
      net_pay: acc.net_pay + l.net_pay,
    }),
    { gross_pay: 0, employer_ni: 0, employee_ni: 0, pension: 0, net_pay: 0 }
  );

  const handleSubmitPayrun = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payroll/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pay_date: payDate,
          lines: computedLines.map((l) => ({
            employee_id: l.employee.id,
            payrun_employee_id: l.employee.payrun_employee_id,
            gross_pay: l.gross_pay,
            additions: l.additions ? [{ description: "One-off payment", amount: l.additions }] : [],
            deductions: l.deductions ? [{ description: "Deduction", amount: l.deductions }] : [],
          })),
          totals,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error ?? "Payroll run failed.");
        return;
      }

      setLines(computedLines);
      setStep(3);
    } catch {
      alert("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64 text-cream-muted">
        Loading payroll data…
      </div>
    );
  }

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.back()}
          className="text-cream-muted hover:text-cream transition-colors"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-cream">Run payroll</h1>
          <p className="text-sm text-cream-muted">Pay date: {payDate}</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 ml-auto">
          {([1, 2, 3] as Step[]).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                  s === step
                    ? "bg-coral text-white"
                    : s < step
                    ? "bg-green text-background"
                    : "bg-surface-hover text-cream-muted border border-surface-border"
                }`}
              >
                {s < step ? "✓" : s}
              </div>
              {s < 3 && <div className="w-8 h-px bg-surface-border" />}
            </div>
          ))}
        </div>
      </div>

      {/* ── Step 1 — Review employees ───────────────────────── */}
      {step === 1 && (
        <div className="space-y-4">
          <Card noPadding>
            <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Employee", "Base pay", "Addition", "Deduction", "Gross this period"].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {computedLines.map((line) => (
                  <tr key={line.employee.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-cream">
                        {line.employee.first_name} {line.employee.last_name}
                      </p>
                      <p className="text-xs text-cream-muted">
                        {line.employee.department ?? "No department"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">
                      {formatCurrency(line.employee.gross_salary / 12)}/mo
                    </td>
                    <td className="px-5 py-3.5">
                      <Input
                        type="number"
                        placeholder="0"
                        min="0"
                        className="w-24 h-7 text-xs"
                        value={overrides[line.employee.id]?.additions ?? ""}
                        onChange={(e) =>
                          setOverrides((prev) => ({
                            ...prev,
                            [line.employee.id]: {
                              ...prev[line.employee.id],
                              additions: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <Input
                        type="number"
                        placeholder="0"
                        min="0"
                        className="w-24 h-7 text-xs"
                        value={overrides[line.employee.id]?.deductions ?? ""}
                        onChange={(e) =>
                          setOverrides((prev) => ({
                            ...prev,
                            [line.employee.id]: {
                              ...prev[line.employee.id],
                              deductions: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-cream">
                      {formatCurrencyFull(line.gross_pay)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-surface-hover">
                  <td className="px-5 py-3.5 font-semibold text-cream-muted" colSpan={4}>
                    Total gross payroll
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-cream text-base">
                    {formatCurrencyFull(totals.gross_pay)}
                  </td>
                </tr>
              </tfoot>
            </table>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button size="lg" onClick={() => setStep(2)}>
              Review &amp; confirm
            </Button>
          </div>
        </div>
      )}

      {/* ── Step 2 — Review and confirm ─────────────────────── */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="bg-coral-dim border border-coral/20 rounded-xl p-4 flex items-start gap-3">
            <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-5 h-5 flex-shrink-0 mt-0.5">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-coral">HMRC RTI submission</p>
              <p className="text-xs text-cream-muted mt-0.5">
                An RTI Full Payment Submission will be sent to HMRC automatically when you confirm this pay run.
                This cannot be undone without filing an amendment.
              </p>
            </div>
          </div>

          <Card noPadding>
            <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Employee", "Gross pay", "Employer NI", "Employee NI", "Pension", "Net pay"].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {computedLines.map((line) => (
                  <tr key={line.employee.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-cream">
                        {line.employee.first_name} {line.employee.last_name}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream">{formatCurrencyFull(line.gross_pay)}</td>
                    <td className="px-5 py-3.5 font-mono text-coral/80">{formatCurrencyFull(line.employer_ni)}</td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrencyFull(line.employee_ni)}</td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrencyFull(line.pension)}</td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-green">{formatCurrencyFull(line.net_pay)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-surface-hover border-t-2 border-surface-border">
                  <td className="px-5 py-4 font-bold text-cream">Total</td>
                  <td className="px-5 py-4 font-mono font-bold text-cream">{formatCurrencyFull(totals.gross_pay)}</td>
                  <td className="px-5 py-4 font-mono font-bold text-coral/80">{formatCurrencyFull(totals.employer_ni)}</td>
                  <td className="px-5 py-4 font-mono font-bold text-cream-muted">{formatCurrencyFull(totals.employee_ni)}</td>
                  <td className="px-5 py-4 font-mono font-bold text-cream-muted">{formatCurrencyFull(totals.pension)}</td>
                  <td className="px-5 py-4 font-mono font-bold text-green text-base">{formatCurrencyFull(totals.net_pay)}</td>
                </tr>
              </tfoot>
            </table>
            </div>
          </Card>

          <div className="flex gap-3 justify-end">
            <Button variant="secondary" size="lg" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button size="lg" loading={loading} onClick={handleSubmitPayrun}>
              Confirm &amp; submit to HMRC
            </Button>
          </div>
        </div>
      )}

      {/* ── Step 3 — Submitted ──────────────────────────────── */}
      {step === 3 && (
        <div className="max-w-lg mx-auto text-center space-y-6 py-8">
          <div className="w-16 h-16 bg-green-dim rounded-full flex items-center justify-center mx-auto">
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
              <path d="M5 13l4 4L19 7" stroke="#00E27A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div>
            <h2 className="text-xl font-bold text-cream mb-2">Payroll submitted</h2>
            <p className="text-cream-muted text-sm">
              RTI submission sent to HMRC. Payslip notifications are being emailed to all {employees.length} employees.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="bg-surface-hover border border-surface-border rounded-xl p-4">
              <p className="text-xs text-cream-muted">Total gross</p>
              <p className="text-xl font-bold text-cream mt-1">{formatCurrency(totals.gross_pay)}</p>
            </div>
            <div className="bg-surface-hover border border-surface-border rounded-xl p-4">
              <p className="text-xs text-cream-muted">Total net</p>
              <p className="text-xl font-bold text-green mt-1">{formatCurrency(totals.net_pay)}</p>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button variant="secondary" size="lg" onClick={() => router.push("/payroll")}>
              View payroll history
            </Button>
            <Button size="lg" onClick={() => router.push("/dashboard")}>
              Back to dashboard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
