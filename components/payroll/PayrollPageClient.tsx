"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, FileText, Download, Printer, Plus, Trash2, ExternalLink } from "lucide-react";
import { formatCurrency, calculateEmployerNI } from "@/lib/utils";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string | null;
  gross_salary: number;
  employment_type: string;
}

interface Snapshot {
  id: string;
  snapshot_date: string;
  total_payroll_cost: number;
  total_people_cost: number;
  headcount: number;
  avg_salary: number;
}

interface Props {
  employees: Employee[];
  snapshots: Snapshot[];
  orgName: string;
}

interface BonusLine {
  id: string;
  employeeId: string;
  amount: string;
  type: "commission" | "bonus" | "one-off";
  description: string;
}

// ---------------------------------------------------------------------------
// Tax / NI helpers
// ---------------------------------------------------------------------------

function calcMonthlyTax(annualGross: number): number {
  const pa = 12570;
  const basic = 50270;
  const higher = 125140;
  if (annualGross <= pa) return 0;
  const taxable = annualGross - pa;
  const atBasic = Math.min(taxable, basic - pa) * 0.2;
  const atHigher =
    Math.max(0, Math.min(taxable - (basic - pa), higher - basic)) * 0.4;
  return (atBasic + atHigher) / 12;
}

function calcMonthlyEmployeeNI(annualGross: number): number {
  const monthly = annualGross / 12;
  const lower = 1048;
  const upper = 4189;
  if (monthly <= lower) return 0;
  return (Math.min(monthly, upper) - lower) * 0.08;
}

// ---------------------------------------------------------------------------
// Report data builders
// ---------------------------------------------------------------------------

function buildPAYESummary(employees: Employee[]) {
  return employees.map((e) => ({
    name: `${e.first_name} ${e.last_name}`,
    department: e.department ?? "—",
    grossMonthly: e.gross_salary / 12,
    incomeTax: calcMonthlyTax(e.gross_salary),
    employeeNI: calcMonthlyEmployeeNI(e.gross_salary),
    totalHMRCLiability:
      calcMonthlyTax(e.gross_salary) + calcMonthlyEmployeeNI(e.gross_salary),
  }));
}

function buildEmployerNIReport(employees: Employee[]) {
  return employees.map((e) => ({
    name: `${e.first_name} ${e.last_name}`,
    department: e.department ?? "—",
    annualSalary: e.gross_salary,
    monthlyEmployerNI: calculateEmployerNI(e.gross_salary) / 12,
    annualEmployerNI: calculateEmployerNI(e.gross_salary),
  }));
}

function buildP11DReport(employees: Employee[]) {
  return employees.map((e) => ({
    name: `${e.first_name} ${e.last_name}`,
    privateHealthcare: e.gross_salary > 30000 ? 1200 : 0,
    companyCarBenefit: 0,
    otherBenefits: 0,
    totalP11DValue: e.gross_salary > 30000 ? 1200 : 0,
  }));
}

function buildFullReport(employees: Employee[]) {
  return employees.map((e) => {
    const pension = Math.max(0, (Math.min(e.gross_salary / 12, 4189) - 520)) * 0.03;
    return {
      name: `${e.first_name} ${e.last_name}`,
      department: e.department ?? "—",
      grossMonthly: e.gross_salary / 12,
      incomeTax: calcMonthlyTax(e.gross_salary),
      employeeNI: calcMonthlyEmployeeNI(e.gross_salary),
      employerNI: calculateEmployerNI(e.gross_salary) / 12,
      pension,
      netPay:
        e.gross_salary / 12 -
        calcMonthlyTax(e.gross_salary) -
        calcMonthlyEmployeeNI(e.gross_salary) -
        pension,
    };
  });
}

// ---------------------------------------------------------------------------
// Report Modal
// ---------------------------------------------------------------------------

function ReportModal({
  title,
  description,
  columns,
  rows,
  onClose,
}: {
  title: string;
  description: string;
  columns: string[];
  rows: (string | number)[][];
  onClose: () => void;
}) {
  const isMoneyColumn = (col: string) => {
    const lower = col.toLowerCase();
    return (
      lower.includes("tax") ||
      lower.includes("ni") ||
      lower.includes("salary") ||
      lower.includes("pay") ||
      lower.includes("cost") ||
      lower.includes("benefit") ||
      lower.includes("liability") ||
      lower.includes("gross") ||
      lower.includes("pension")
    );
  };

  const handleExportCSV = () => {
    const header = columns.join(",");
    const body = rows
      .map((row) =>
        row
          .map((cell) =>
            typeof cell === "string" && cell.includes(",")
              ? `"${cell}"`
              : String(cell)
          )
          .join(",")
      )
      .join("\n");
    const csv = `${header}\n${body}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "_").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-5xl max-h-[85vh] bg-surface border border-surface-border rounded-2xl flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border flex-shrink-0">
          <h2 className="font-semibold text-cream text-lg">{title}</h2>
          <button
            onClick={onClose}
            className="text-cream-muted hover:text-cream transition-colors p-1 rounded-lg hover:bg-surface-hover"
            aria-label="Close modal"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-cream-muted italic px-6 pb-3 pt-3 border-b border-surface-border flex-shrink-0">
          {description}
        </p>

        {/* Scrollable table */}
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-surface z-10">
              <tr className="border-b border-surface-border">
                {columns.map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left font-medium text-cream-muted/70 uppercase tracking-wider whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={i}
                  className={cn(
                    "border-b border-surface-border last:border-0",
                    i % 2 === 1 && "bg-surface-hover"
                  )}
                >
                  {row.map((cell, j) => (
                    <td key={j} className="px-4 py-3 whitespace-nowrap">
                      {typeof cell === "number" ? (
                        <span className="font-mono text-cream">
                          {isMoneyColumn(columns[j])
                            ? formatCurrency(cell)
                            : cell.toLocaleString("en-GB")}
                        </span>
                      ) : (
                        <span className="text-cream-muted">{cell}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-8 text-center text-cream-muted"
                  >
                    No data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-3 border-t border-surface-border flex-shrink-0">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 text-sm text-cream-muted hover:text-cream bg-surface-hover border border-surface-border px-4 py-2 rounded-lg transition-colors"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 text-sm text-cream-muted hover:text-cream bg-surface-hover border border-surface-border px-4 py-2 rounded-lg transition-colors"
          >
            <Printer size={14} />
            Print
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function PayrollPageClient({ employees, snapshots, orgName }: Props) {
  const [showReportDropdown, setShowReportDropdown] = useState(false);
  const [activeReport, setActiveReport] = useState<
    null | "paye" | "employer_ni" | "p11d" | "full"
  >(null);
  const [bonuses, setBonuses] = useState<BonusLine[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowReportDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalAnnualGross = employees.reduce((s, e) => s + e.gross_salary, 0);
  const totalMonthlyGross = totalAnnualGross / 12;
  const totalMonthlyEmployerNI = employees.reduce(
    (s, e) => s + calculateEmployerNI(e.gross_salary) / 12,
    0
  );

  const addBonus = () => {
    setBonuses((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        employeeId: employees[0]?.id ?? "",
        amount: "",
        type: "bonus",
        description: "",
      },
    ]);
  };

  const removeBonus = (id: string) => {
    setBonuses((prev) => prev.filter((b) => b.id !== id));
  };

  const updateBonus = (id: string, field: keyof BonusLine, value: string) => {
    setBonuses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const totalBonusAmount = bonuses.reduce(
    (s, b) => s + (parseFloat(b.amount) || 0),
    0
  );

  // Report configs
  const reportConfigs = {
    paye: {
      title: "PAYE Summary",
      description:
        "Your monthly PAYE liability — the total income tax and employee National Insurance due to HMRC. You should pay this by the 19th of the following month (22nd if paying electronically).",
      columns: [
        "Employee",
        "Department",
        "Monthly Gross",
        "Income Tax",
        "Employee NI",
        "Total HMRC Liability",
      ],
      rows: buildPAYESummary(employees).map((r) => [
        r.name,
        r.department,
        r.grossMonthly,
        r.incomeTax,
        r.employeeNI,
        r.totalHMRCLiability,
      ]),
    },
    employer_ni: {
      title: "Employer NI Report",
      description:
        "The employer National Insurance cost by employee and department. This is a cost to your business on top of salary, currently at 13.8% above the Secondary Threshold.",
      columns: [
        "Employee",
        "Department",
        "Annual Salary",
        "Monthly Employer NI",
        "Annual Employer NI",
      ],
      rows: buildEmployerNIReport(employees).map((r) => [
        r.name,
        r.department,
        r.annualSalary,
        r.monthlyEmployerNI,
        r.annualEmployerNI,
      ]),
    },
    p11d: {
      title: "P11D Benefits Report",
      description:
        "A list of taxable benefits provided to employees for P11D year-end filing. P11Ds must be submitted to HMRC by 6 July after the end of the tax year.",
      columns: [
        "Employee",
        "Private Healthcare",
        "Company Car",
        "Other Benefits",
        "Total P11D Value",
      ],
      rows: buildP11DReport(employees).map((r) => [
        r.name,
        r.privateHealthcare,
        r.companyCarBenefit,
        r.otherBenefits,
        r.totalP11DValue,
      ]),
    },
    full: {
      title: "Full Payroll Report",
      description:
        "A complete breakdown of all pay elements including gross pay, deductions, employer costs and net pay for every employee this period.",
      columns: [
        "Employee",
        "Department",
        "Gross Monthly",
        "Income Tax",
        "Employee NI",
        "Employer NI",
        "Pension",
        "Net Pay",
      ],
      rows: buildFullReport(employees).map((r) => [
        r.name,
        r.department,
        r.grossMonthly,
        r.incomeTax,
        r.employeeNI,
        r.employerNI,
        r.pension,
        r.netPay,
      ]),
    },
  };

  return (
    <div className="space-y-8">
      {/* ------------------------------------------------------------------ */}
      {/* Header row                                                           */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Payroll</h1>
          <p className="text-sm text-cream-muted mt-0.5">
            {snapshots.length} pay run{snapshots.length !== 1 ? "s" : ""} on
            record
          </p>
        </div>
        <div className="flex gap-3 items-center">
          {/* Run report dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowReportDropdown((v) => !v)}
              className="bg-surface-hover border border-surface-border text-cream-muted hover:text-cream px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
            >
              <FileText size={14} />
              Run report
              <ChevronDown
                size={14}
                className={cn(
                  "transition-transform",
                  showReportDropdown && "rotate-180"
                )}
              />
            </button>
            {showReportDropdown && (
              <div className="absolute right-0 top-full mt-1 bg-surface border border-surface-border rounded-xl shadow-xl z-20 w-52 py-1">
                {(
                  [
                    { key: "paye", label: "PAYE Summary" },
                    { key: "employer_ni", label: "Employer NI Report" },
                    { key: "p11d", label: "P11D Benefits Report" },
                    { key: "full", label: "Full Payroll Report" },
                  ] as const
                ).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveReport(key);
                      setShowReportDropdown(false);
                    }}
                    className="w-full px-4 py-2.5 text-sm text-cream hover:bg-surface-hover cursor-pointer flex items-center gap-2 text-left transition-colors"
                  >
                    <FileText size={14} className="text-cream-muted flex-shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Run payroll CTA */}
          <Link
            href="/payroll/new"
            className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Run payroll
          </Link>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Employee salary overview                                             */}
      {/* ------------------------------------------------------------------ */}
      <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <p className="text-sm font-semibold text-cream">
            Employees on payroll
          </p>
          <p className="text-sm text-cream-muted">
            {formatCurrency(totalAnnualGross)}{" "}
            <span className="text-cream-muted/60">annual</span>
          </p>
        </div>

        {employees.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-cream-muted text-sm mb-4">
              No employees found. Add your team to calculate payroll costs.
            </p>
            <Link
              href="/employees"
              className="inline-flex items-center gap-2 text-sm text-coral hover:opacity-80 transition-opacity"
            >
              <ExternalLink size={14} />
              Go to Employees
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {[
                  "Name",
                  "Gross (mo.)",
                  "Income Tax",
                  "Employee NI",
                  "Employer NI",
                  "Net Pay",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => {
                const grossMo = e.gross_salary / 12;
                const tax = calcMonthlyTax(e.gross_salary);
                const empNI = calcMonthlyEmployeeNI(e.gross_salary);
                const erNI = calculateEmployerNI(e.gross_salary) / 12;
                const pension = Math.max(0, (Math.min(grossMo, 4189) - 520)) * 0.03;
                const netPay = grossMo - tax - empNI - pension;
                return (
                  <tr
                    key={e.id}
                    className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-cream font-medium">{e.first_name} {e.last_name}</p>
                      <p className="text-xs text-cream-muted">{e.department ?? "—"}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream">{formatCurrency(grossMo)}</td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrency(tax)}</td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrency(empNI)}</td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">{formatCurrency(erNI)}</td>
                    <td className="px-5 py-3.5 font-mono text-green">{formatCurrency(netPay)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-surface-hover border-t border-surface-border">
                <td className="px-5 py-3.5 font-semibold text-cream text-sm">Total</td>
                <td className="px-5 py-3.5 font-mono font-semibold text-cream">
                  {formatCurrency(totalMonthlyGross)}
                </td>
                <td className="px-5 py-3.5 font-mono font-semibold text-cream-muted">
                  {formatCurrency(employees.reduce((s, e) => s + calcMonthlyTax(e.gross_salary), 0))}
                </td>
                <td className="px-5 py-3.5 font-mono font-semibold text-cream-muted">
                  {formatCurrency(employees.reduce((s, e) => s + calcMonthlyEmployeeNI(e.gross_salary), 0))}
                </td>
                <td className="px-5 py-3.5 font-mono font-semibold text-cream-muted">
                  {formatCurrency(totalMonthlyEmployerNI)}
                </td>
                <td className="px-5 py-3.5 font-mono font-semibold text-green">
                  {formatCurrency(employees.reduce((s, e) => {
                    const grossMo = e.gross_salary / 12;
                    const pension = Math.max(0, (Math.min(grossMo, 4189) - 520)) * 0.03;
                    return s + grossMo - calcMonthlyTax(e.gross_salary) - calcMonthlyEmployeeNI(e.gross_salary) - pension;
                  }, 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Commissions & bonuses                                                */}
      {/* ------------------------------------------------------------------ */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-cream">
            Commissions &amp; bonuses
          </h2>
          <button
            onClick={addBonus}
            className="flex items-center gap-1.5 text-sm text-coral hover:opacity-80 transition-opacity"
          >
            <Plus size={14} />
            Add line
          </button>
        </div>

        {bonuses.length === 0 ? (
          <p className="text-sm text-cream-muted">
            No additional pay elements this period.
          </p>
        ) : (
          <div className="space-y-2">
            {bonuses.map((b) => (
              <div
                key={b.id}
                className="flex gap-3 items-center"
              >
                {/* Employee select */}
                <select
                  value={b.employeeId}
                  onChange={(e) => updateBonus(b.id, "employeeId", e.target.value)}
                  className="bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream focus:outline-none focus:ring-1 focus:ring-coral/40"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.first_name} {emp.last_name}
                    </option>
                  ))}
                </select>

                {/* Amount */}
                <div className="relative w-32">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm pointer-events-none">
                    £
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={b.amount}
                    onChange={(e) => updateBonus(b.id, "amount", e.target.value)}
                    placeholder="0"
                    className="w-full bg-background border border-surface-border rounded-lg pl-7 pr-3 py-2 text-sm text-cream focus:outline-none focus:ring-1 focus:ring-coral/40"
                  />
                </div>

                {/* Type */}
                <select
                  value={b.type}
                  onChange={(e) =>
                    updateBonus(
                      b.id,
                      "type",
                      e.target.value as BonusLine["type"]
                    )
                  }
                  className="bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream focus:outline-none focus:ring-1 focus:ring-coral/40"
                >
                  <option value="commission">Commission</option>
                  <option value="bonus">Bonus</option>
                  <option value="one-off">One-off</option>
                </select>

                {/* Description */}
                <input
                  type="text"
                  value={b.description}
                  onChange={(e) => updateBonus(b.id, "description", e.target.value)}
                  placeholder="e.g. Q1 target hit"
                  className="flex-1 bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream focus:outline-none focus:ring-1 focus:ring-coral/40"
                />

                {/* Remove */}
                <button
                  onClick={() => removeBonus(b.id)}
                  className="text-cream-muted hover:text-coral transition-colors p-1.5 rounded-lg hover:bg-surface-hover"
                  aria-label="Remove line"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {bonuses.length > 0 && (
          <div className="mt-4 bg-green-dim border border-surface-border rounded-xl px-5 py-3">
            <p className="text-sm font-semibold text-green">
              Total additional pay this period:{" "}
              {formatCurrency(totalBonusAmount)}
            </p>
          </div>
        )}

        <p className="mt-4 text-xs text-cream-muted flex items-center gap-1">
          Connect your CRM to automate commission imports — coming soon.{" "}
          <a
            href="mailto:hello@paply.co.uk"
            className="text-coral hover:opacity-80 transition-opacity"
          >
            Contact us
          </a>
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Payroll history                                                       */}
      {/* ------------------------------------------------------------------ */}
      <div>
        <h2 className="text-base font-semibold text-cream mb-4">
          Payroll history
        </h2>
        <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
          {snapshots.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-cream-muted">
                No payroll runs yet. Run your first payroll to start building
                history.
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  {[
                    "Pay date",
                    "Headcount",
                    "Payroll cost",
                    "People cost",
                    "Avg. salary",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {snapshots.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors"
                  >
                    <td className="px-5 py-3.5 text-cream font-medium">
                      {new Date(s.snapshot_date).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-cream-muted">
                      {s.headcount}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream">
                      {formatCurrency(s.total_payroll_cost)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream">
                      {formatCurrency(s.total_people_cost)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">
                      {formatCurrency(s.avg_salary)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Report modal                                                          */}
      {/* ------------------------------------------------------------------ */}
      {activeReport && (
        <ReportModal
          {...reportConfigs[activeReport]}
          onClose={() => setActiveReport(null)}
        />
      )}
    </div>
  );
}
