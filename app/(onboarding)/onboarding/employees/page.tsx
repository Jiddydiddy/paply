"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { formatCurrency, isValidNINumber, isSalarySacrificeEligible } from "@/lib/utils";

interface EmployeeRow {
  first_name: string;
  last_name: string;
  email: string;
  ni_number: string;
  employment_type: "full_time" | "part_time" | "contractor";
  gross_salary: string;
  department: string;
  start_date: string;
}

interface ImportSummary {
  count: number;
  totalAnnualCost: number;
  salarySacrificeEligible: number;
}

const EMPTY_EMPLOYEE: EmployeeRow = {
  first_name: "",
  last_name: "",
  email: "",
  ni_number: "",
  employment_type: "full_time",
  gross_salary: "",
  department: "",
  start_date: "",
};

export default function OnboardingEmployeesPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"manual" | "csv">("manual");
  const [employees, setEmployees] = useState<EmployeeRow[]>([{ ...EMPTY_EMPLOYEE }]);
  const [csvError, setCsvError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvError("");

    Papa.parse<EmployeeRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setCsvError("CSV parse error: " + results.errors[0].message);
          return;
        }
        setEmployees(results.data);
        setMode("manual");
      },
    });
  };

  const updateEmployee = (index: number, field: keyof EmployeeRow, value: string) => {
    setEmployees((prev) =>
      prev.map((emp, i) => (i === index ? { ...emp, [field]: value } : emp))
    );
  };

  const addEmployee = () => setEmployees((prev) => [...prev, { ...EMPTY_EMPLOYEE }]);

  const removeEmployee = (index: number) =>
    setEmployees((prev) => prev.filter((_, i) => i !== index));

  const validate = (): string | null => {
    for (let i = 0; i < employees.length; i++) {
      const emp = employees[i];
      if (!emp.first_name || !emp.last_name)
        return `Employee ${i + 1}: name is required.`;
      if (!emp.email || !emp.email.includes("@"))
        return `Employee ${i + 1}: valid email is required.`;
      if (emp.ni_number && !isValidNINumber(emp.ni_number))
        return `Employee ${i + 1}: NI number format is invalid (e.g. AB123456C).`;
      if (!emp.gross_salary || isNaN(Number(emp.gross_salary)))
        return `Employee ${i + 1}: valid salary is required.`;
      if (!emp.start_date) return `Employee ${i + 1}: start date is required.`;
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employees }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Import failed.");
        return;
      }

      setSummary(data.summary);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (summary) {
    return (
      <OnboardingShell
        currentStep="employees"
        title="Employees imported"
        description="Here's a summary of your team."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-surface-hover border border-surface-border rounded-xl p-4">
              <p className="text-xs text-cream-muted mb-1">Employees</p>
              <p className="text-2xl font-bold text-cream">{summary.count}</p>
            </div>
            <div className="bg-surface-hover border border-surface-border rounded-xl p-4">
              <p className="text-xs text-cream-muted mb-1">Est. annual cost</p>
              <p className="text-2xl font-bold text-cream">
                {formatCurrency(summary.totalAnnualCost)}
              </p>
            </div>
            <div className="bg-green-dim border border-green/20 rounded-xl p-4">
              <p className="text-xs text-green/80 mb-1">Salary sacrifice</p>
              <p className="text-2xl font-bold text-green">
                {summary.salarySacrificeEligible}
              </p>
            </div>
          </div>

          {summary.salarySacrificeEligible > 0 && (
            <div className="bg-green-dim border border-green/20 rounded-lg p-3 text-sm text-green/90">
              <strong>{summary.salarySacrificeEligible} employees</strong> are eligible for
              salary sacrifice — activate it in the next step to start saving on employer NI.
            </div>
          )}

          <Button
            size="lg"
            className="w-full"
            onClick={() => router.push("/onboarding/modules")}
          >
            Choose modules
          </Button>
        </div>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      currentStep="employees"
      title="Import your team"
      description="Add employees manually or upload a CSV. You can add more later."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Mode toggle + CSV upload */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="text-sm text-coral hover:underline flex items-center gap-1.5"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path
                fillRule="evenodd"
                d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
            Upload CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCSVUpload}
          />
          <a
            href="/templates/employees.csv"
            download
            className="text-sm text-cream-muted hover:text-cream"
          >
            Download template
          </a>
          {csvError && <p className="text-xs text-red-400">{csvError}</p>}
        </div>

        {/* Employee rows */}
        <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
          {employees.map((emp, i) => (
            <div
              key={i}
              className="bg-surface-hover border border-surface-border rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-cream-muted">
                  Employee {i + 1}
                </span>
                {employees.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEmployee(i)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="First name"
                  required
                  value={emp.first_name}
                  onChange={(e) => updateEmployee(i, "first_name", e.target.value)}
                />
                <Input
                  placeholder="Last name"
                  required
                  value={emp.last_name}
                  onChange={(e) => updateEmployee(i, "last_name", e.target.value)}
                />
              </div>
              <Input
                placeholder="Email"
                type="email"
                required
                value={emp.email}
                onChange={(e) => updateEmployee(i, "email", e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="NI number (e.g. AB123456C)"
                  value={emp.ni_number}
                  onChange={(e) => updateEmployee(i, "ni_number", e.target.value)}
                />
                <Input
                  placeholder="Annual salary (£)"
                  type="number"
                  min="0"
                  required
                  value={emp.gross_salary}
                  onChange={(e) => updateEmployee(i, "gross_salary", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Department"
                  value={emp.department}
                  onChange={(e) => updateEmployee(i, "department", e.target.value)}
                />
                <Input
                  placeholder="Start date"
                  type="date"
                  required
                  value={emp.start_date}
                  onChange={(e) => updateEmployee(i, "start_date", e.target.value)}
                />
              </div>
              <Select
                value={emp.employment_type}
                onChange={(e) =>
                  updateEmployee(
                    i,
                    "employment_type",
                    e.target.value as EmployeeRow["employment_type"]
                  )
                }
                options={[
                  { value: "full_time", label: "Full time" },
                  { value: "part_time", label: "Part time" },
                  { value: "contractor", label: "Contractor" },
                ]}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addEmployee}
          className="text-sm text-coral hover:underline flex items-center gap-1.5"
        >
          + Add another employee
        </button>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Import {employees.length} employee{employees.length !== 1 ? "s" : ""}
        </Button>
      </form>
    </OnboardingShell>
  );
}
