"use client";

import { useState } from "react";
import { Plus, Users, Mail, RefreshCw } from "lucide-react";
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
import type { PlanTier } from "@/types";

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
  invite_status?: "not_invited" | "invited" | "active";
  invited_at?: string | null;
  last_sign_in_at?: string | null;
}

type InviteState = "not_invited" | "invited" | "active";

function computeInviteState(emp: EmployeeRow): InviteState {
  if (emp.last_sign_in_at) return "active";
  if (emp.invited_at) return "invited";
  return "not_invited";
}

interface Props {
  employees: EmployeeRow[];
  orgId: string;
  orgIndustry?: string;
  orgRegion?: string;
  totalAnnualCost: number;
  planTier: PlanTier;
  seatLimit: number;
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

function InviteBadge({ status }: { status?: "not_invited" | "invited" | "active" }) {
  if (status === "active") return (
    <span className="inline-flex items-center gap-1 text-xs bg-green-dim border border-green/20 rounded-full px-2.5 py-0.5 text-green font-medium">
      Portal active
    </span>
  );
  if (status === "invited") return (
    <span className="inline-flex items-center gap-1 text-xs bg-yellow-500/10 border border-yellow-500/20 rounded-full px-2.5 py-0.5 text-yellow-400 font-medium">
      Invited
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-xs bg-surface-hover border border-surface-border rounded-full px-2.5 py-0.5 text-cream-muted">
      Not invited
    </span>
  );
}

export default function EmployeesClient({
  employees,
  orgId,
  orgIndustry,
  orgRegion,
  totalAnnualCost,
  planTier,
  seatLimit,
}: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTeamsPanel, setShowTeamsPanel] = useState(false);
  const [deactivatingEmployee, setDeactivatingEmployee] = useState<EmployeeRow | null>(null);
  const [localEmployees, setLocalEmployees] = useState<EmployeeRow[]>(employees);
  const [invitingId, setInvitingId] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState<{ id: string; ok: boolean; text: string } | null>(null);
  const [inviteLinkModal, setInviteLinkModal] = useState<{ email: string; url: string; emailSent: boolean } | null>(null);

  const handleAdded = () => {
    setShowAddModal(false);
    window.location.reload();
  };

  const handleDeactivated = () => {
    setDeactivatingEmployee(null);
    window.location.reload();
  };

  const sendInvite = async (emp: EmployeeRow) => {
    setInvitingId(emp.id);
    setInviteMessage(null);
    try {
      const res = await fetch("/api/employees/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: emp.id }),
      });
      const data = await res.json();
      if (res.ok) {
        setLocalEmployees((prev) =>
          prev.map((e) =>
            e.id === emp.id
              ? { ...e, invite_status: "invited", invited_at: new Date().toISOString() }
              : e
          )
        );
        setInviteMessage({
          id: emp.id,
          ok: true,
          text: data.emailSent
            ? `Invite emailed to ${emp.email}`
            : `Invite link created — email delivery not configured, copy the link to share manually.`,
        });
        if (data.inviteUrl) {
          setInviteLinkModal({ email: emp.email, url: data.inviteUrl, emailSent: !!data.emailSent });
        }
      } else {
        setInviteMessage({ id: emp.id, ok: false, text: data.error ?? "Failed to send invite." });
      }
    } catch {
      setInviteMessage({ id: emp.id, ok: false, text: "Network error." });
    } finally {
      setInvitingId(null);
    }
  };

  const activeCount = localEmployees.filter((e) => !e.status || e.status === "active").length;
  const atLimit = activeCount >= seatLimit;
  const seatPct = Math.min((activeCount / seatLimit) * 100, 100);
  const seatWarning = seatPct >= 80;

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
            disabled={atLimit}
            title={atLimit ? `Seat limit reached (${seatLimit})` : undefined}
            className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Add employee
          </button>
        </div>
      </div>

      {/* Seat usage bar */}
      <div className="bg-surface border border-surface-border rounded-xl px-5 py-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-cream-muted uppercase tracking-wider">
            Seats used
          </p>
          <span className={`text-xs font-medium ${seatWarning ? "text-yellow-400" : "text-cream-muted"}`}>
            {activeCount} / {seatLimit === 99999 ? "∞" : seatLimit}
            {" "}<span className="text-cream-muted/50 font-normal capitalize">({planTier} plan)</span>
          </span>
        </div>
        <div className="w-full bg-background rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${atLimit ? "bg-coral" : seatWarning ? "bg-yellow-400" : "bg-green"}`}
            style={{ width: `${seatPct}%` }}
          />
        </div>
        {atLimit && (
          <p className="text-xs text-coral mt-2">
            Seat limit reached. <a href="/settings/billing" className="underline hover:opacity-80">Upgrade your plan</a> to add more employees.
          </p>
        )}
      </div>

      {/* Invite feedback toast */}
      {inviteMessage && (
        <div className={`flex items-center gap-2 text-sm rounded-xl px-4 py-3 border ${
          inviteMessage.ok
            ? "text-green bg-green-dim border-green/20"
            : "text-red-400 bg-red-500/10 border-red-500/20"
        }`}>
          {inviteMessage.text}
        </div>
      )}

      {/* Table card */}
      <Card noPadding>
        {localEmployees.length === 0 ? (
          <div className="relative overflow-hidden">
            <div className="overflow-x-auto blur-sm opacity-30 pointer-events-none select-none" aria-hidden="true">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-border">
                    {["Name", "Department", "Salary", "Status", "Portal access", ""].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: "Alex Johnson", dept: "Engineering", salary: "£52,000" },
                    { name: "Sam Williams", dept: "Sales", salary: "£38,000" },
                    { name: "Jordan Lee", dept: "Operations", salary: "£45,000" },
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-surface-border">
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-cream">{row.name}</p>
                        <p className="text-xs text-cream-muted">••••@company.com</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-cream-muted">{row.dept}</td>
                      <td className="px-5 py-4 text-sm font-mono text-cream">{row.salary}</td>
                      <td className="px-5 py-4"><span className="text-xs bg-green-dim border border-green/20 rounded px-2 py-0.5 text-green">Active</span></td>
                      <td className="px-5 py-4"><span className="text-xs bg-surface-hover rounded px-2 py-0.5 text-cream-muted">Not invited</span></td>
                      <td className="px-5 py-4" />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-surface/40 via-surface/80 to-surface">
              <Users className="w-12 h-12 text-cream-muted/30 mb-4" />
              <p className="text-cream font-semibold text-base mb-1">Add your first employee</p>
              <p className="text-cream-muted text-sm mb-5 max-w-xs text-center">
                Once added, you can send them an invite so they can access their own portal.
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
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Salary</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Annual Cost</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Start Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider">Portal access</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {localEmployees.map((emp) => {
                  const isActive = !emp.status || emp.status === "active";
                  const isSending = invitingId === emp.id;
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
                      <td className="px-5 py-4">
                        <InviteBadge status={computeInviteState(emp)} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Invite / Resend button */}
                          {isActive && computeInviteState(emp) !== "active" && (
                            <button
                              onClick={() => sendInvite(emp)}
                              disabled={isSending}
                              title={computeInviteState(emp) === "invited" ? "Resend invite" : "Send portal invite"}
                              className="inline-flex items-center gap-1 text-xs text-cream-muted hover:text-coral transition-colors disabled:opacity-40"
                            >
                              {isSending ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Mail className="w-3.5 h-3.5" />
                              )}
                              {computeInviteState(emp) === "invited" ? "Resend invite" : "Invite"}
                            </button>
                          )}
                          {/* Deactivate */}
                          {isActive && (
                            <button
                              onClick={() => setDeactivatingEmployee(emp)}
                              className="text-xs text-cream-muted hover:text-coral transition-colors"
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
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
          seatLimit={seatLimit}
          currentCount={activeCount}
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

      {inviteLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-surface rounded-2xl border border-surface-border shadow-2xl p-6">
            <button
              onClick={() => setInviteLinkModal(null)}
              className="absolute top-4 right-4 text-cream-muted hover:text-cream text-xl leading-none"
              aria-label="Close"
            >
              ×
            </button>
            <h3 className="text-cream font-bold text-lg mb-1">Invite link ready</h3>
            <p className="text-xs text-cream-muted mb-4">
              {inviteLinkModal.emailSent
                ? `We emailed a copy to ${inviteLinkModal.email}. You can also share this link directly.`
                : `Email delivery isn't configured yet — copy this link and send it to ${inviteLinkModal.email} yourself. It expires in 7 days.`}
            </p>
            <div className="flex items-stretch gap-2 mb-4">
              <input
                readOnly
                value={inviteLinkModal.url}
                className="flex-1 bg-background border border-surface-border rounded-lg px-3 py-2 text-xs text-cream font-mono truncate"
                onFocus={(e) => e.currentTarget.select()}
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(inviteLinkModal.url);
                }}
                className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Copy
              </button>
            </div>
            <p className="text-[11px] text-cream-muted/70">
              The employee will use this link to set a password and access their portal.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
