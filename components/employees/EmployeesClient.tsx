"use client";

import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import AddEmployeeModal from "./AddEmployeeModal";
import ManageTeamsPanel from "./ManageTeamsPanel";
import DeactivateEmployeeModal from "./DeactivateEmployeeModal";
import {
  formatCurrency,
  formatDate,
  calculateTotalPeopleCost,
} from "@/lib/utils";

interface EmployeeRow {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string | null;
  employment_type: string;
  gross_salary: number;
  start_date: string;
  pension_eligible: boolean;
  salary_sacrifice_eligible: boolean;
  job_title?: string | null;
  status?: string | null;
}

interface Props {
  employees: EmployeeRow[];
  orgId: string;
  orgIndustry?: string;
  orgRegion?: string;
  totalAnnualCost: number;
}

function formatEmploymentType(type: string): string {
  return type.replace(/_/g, " ");
}

function StatusBadge({ status }: { status?: string | null }) {
  if (!status || status === "active") return <Badge variant="green">Active</Badge>;
  if (status === "inactive") return <Badge variant="default">Inactive</Badge>;
  if (status === "on_leave") return <Badge variant="yellow">On leave</Badge>;
  if (status === "probation") return <Badge variant="blue">Probation</Badge>;
  return <Badge variant="green">Active</Badge>;
}

export default function EmployeesClient({
  employees,
  orgId,
  orgIndustry,
  orgRegion,
  totalAnnualCost,
}: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTeamsPanel, setShowTeamsPanel] = useState(false);
  const [deactivatingEmployee, setDeactivatingEmployee] = useState<EmployeeRow | null>(null);

  const [localEmployees] = useState<EmployeeRow[]>(employees);

  const handleAdded = () => {
    setShowAddModal(false);
    window.location.reload();
  };

  const handleDeactivated = () => {
    setDeactivatingEmployee(null);
    window.location.reload();
  };

  const activeCount = localEmployees.filter((e) => !e.status || e.status === "active").length;

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-cream">Employees</h1>
          <p className="text-sm text-cream-muted mt-1">
            {activeCount} active &middot;{" "}
            {formatCurrency(totalAnnualCost)} annual cost
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setShowTeamsPanel(true)}
            className="bg-surface-hover border border-surface-border text-cream-muted hover:text-cream px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
          >
            <Users className="w-4 h-4" />
            Manage teams
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Add employee
          </button>
        </div>
      </div>

      {/* Table card */}
      <Card noPadding>
        {localEmployees.length === 0 ? (
          <div className="relative overflow-hidden">
            {/* Ghost preview rows */}
            <div className="overflow-x-auto blur-sm opacity-30 pointer-events-none select-none" aria-hidden="true">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-border">
                    {["Name", "Job Title", "Department", "Type", "Salary", "Annual Cost", "Start Date", "Status", ""].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: "Alex Johnson", title: "Software Engineer", dept: "Engineering", salary: "£52,000" },
                    { name: "Sam Williams", title: "Account Executive", dept: "Sales", salary: "£38,000" },
                    { name: "Jordan Lee", title: "Operations Manager", dept: "Operations", salary: "£45,000" },
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-surface-border">
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-cream">{row.name}</p>
                        <p className="text-xs text-cream-muted">••••@company.com</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-cream-muted">{row.title}</td>
                      <td className="px-5 py-4 text-sm text-cream-muted">{row.dept}</td>
                      <td className="px-5 py-4"><span className="text-xs bg-surface-hover border border-surface-border rounded px-2 py-0.5 text-cream-muted">Full time</span></td>
                      <td className="px-5 py-4 text-sm font-mono text-cream">{row.salary}</td>
                      <td className="px-5 py-4 text-sm font-mono text-cream-muted">••••</td>
                      <td className="px-5 py-4 text-sm text-cream-muted">1 Jan 2024</td>
                      <td className="px-5 py-4"><span className="text-xs bg-green-dim border border-green/20 rounded px-2 py-0.5 text-green">Active</span></td>
                      <td className="px-5 py-4" />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Empty state overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-surface/40 via-surface/80 to-surface">
              <Users className="w-12 h-12 text-cream-muted/30 mb-4" />
              <p className="text-cream font-semibold text-base mb-1">Add your first employee</p>
              <p className="text-cream-muted text-sm mb-5 max-w-xs text-center">
                Employees unlock payroll costing, wellbeing insights, and your people dashboard.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                Add employee
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Name</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Job Title</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Department</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Type</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Salary</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Annual Cost</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Start Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {localEmployees.map((emp) => {
                  const isActive = !emp.status || emp.status === "active";
                  return (
                    <tr
                      key={emp.id}
                      className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-cream">
                          {emp.first_name} {emp.last_name}
                        </p>
                        <p className="text-xs text-cream-muted mt-0.5">{emp.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-cream-muted">{emp.job_title ?? "—"}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-cream-muted">{emp.department ?? "—"}</span>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="default">{formatEmploymentType(emp.employment_type)}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-mono text-cream">{formatCurrency(emp.gross_salary)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-mono text-cream-muted">
                          {formatCurrency(calculateTotalPeopleCost(emp.gross_salary))}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-cream-muted">{formatDate(emp.start_date)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isActive && (
                          <button
                            onClick={() => setDeactivatingEmployee(emp)}
                            className="text-xs text-cream-muted hover:text-coral transition-colors"
                          >
                            Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modals / Panels */}
      {showAddModal && (
        <AddEmployeeModal
          orgId={orgId}
          onClose={() => setShowAddModal(false)}
          onAdded={handleAdded}
        />
      )}

      {showTeamsPanel && (
        <ManageTeamsPanel
          orgId={orgId}
          employees={localEmployees.map((e) => ({
            id: e.id,
            first_name: e.first_name,
            last_name: e.last_name,
            department: e.department,
          }))}
          onClose={() => setShowTeamsPanel(false)}
        />
      )}

      {deactivatingEmployee && (
        <DeactivateEmployeeModal
          employee={deactivatingEmployee}
          orgIndustry={orgIndustry}
          orgRegion={orgRegion}
          onClose={() => setDeactivatingEmployee(null)}
          onDeactivated={handleDeactivated}
        />
      )}
    </div>
  );
}
