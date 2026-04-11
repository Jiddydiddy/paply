"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

interface NmwWarning {
  message: string;
  applicable_rate: number;
  effective_hourly: number;
}

interface PensionRequest {
  id: string;
  employee: { id: string; name: string; email: string; gross_salary: number } | null;
  current_pct: number;
  requested_pct: number;
  ni_saving_if_ss: number;
  notes: string | null;
  created_at: string;
  nmwWarning: NmwWarning | null;
}

interface EWARequest {
  id: string;
  employee: { id: string; name: string; email: string } | null;
  amount: number;
  fee: number;
  notes: string | null;
  created_at: string;
  nmwWarning: NmwWarning | null;
}

interface Props {
  pensionRequests: PensionRequest[];
  ewaRequests: EWARequest[];
}

type Tab = "pension" | "ewa";

export default function ApprovalsClient({
  pensionRequests,
  ewaRequests,
}: Props) {
  const [tab, setTab] = useState<Tab>(
    pensionRequests.length > 0 ? "pension" : "ewa"
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  function toggleOverride(id: string) {
    setOverrides((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function approvePension(
    id: string,
    approvalType: "salary_sacrifice" | "standard"
  ) {
    setBusy(id);
    setError("");
    try {
      const res = await fetch("/api/admin/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "pension",
          id,
          approvalType,
          effectiveDate: new Date().toISOString().slice(0, 10),
          override: !!overrides[id],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to approve.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(null);
    }
  }

  async function approveEWA(id: string) {
    setBusy(id);
    setError("");
    try {
      const res = await fetch("/api/admin/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ewa",
          id,
          override: !!overrides[id],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to approve.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Approvals</h1>
        <p className="text-sm text-cream-muted mt-1">
          Review pending pension and earned-wage-access requests from your team.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab("pension")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === "pension"
              ? "bg-coral-dim text-coral border border-coral/30"
              : "bg-surface text-cream-muted border border-surface-border hover:text-cream"
          }`}
        >
          Pension changes
          {pensionRequests.length > 0 && (
            <span className="ml-2 text-xs bg-coral text-white rounded-full px-2 py-0.5">
              {pensionRequests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("ewa")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === "ewa"
              ? "bg-coral-dim text-coral border border-coral/30"
              : "bg-surface text-cream-muted border border-surface-border hover:text-cream"
          }`}
        >
          Wage access
          {ewaRequests.length > 0 && (
            <span className="ml-2 text-xs bg-coral text-white rounded-full px-2 py-0.5">
              {ewaRequests.length}
            </span>
          )}
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {tab === "pension" && (
        <div className="space-y-3">
          {pensionRequests.length === 0 ? (
            <Card>
              <p className="text-sm text-cream-muted">
                No pending pension requests.
              </p>
            </Card>
          ) : (
            pensionRequests.map((req) => (
              <Card key={req.id}>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-cream">
                      {req.employee?.name ?? "Unknown employee"}
                    </p>
                    <p className="text-xs text-cream-muted">{req.employee?.email}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs">
                      <div>
                        <span className="text-cream-muted">From </span>
                        <span className="text-cream font-mono">{req.current_pct}%</span>
                        <span className="text-cream-muted"> → </span>
                        <span className="text-coral font-mono font-semibold">
                          {req.requested_pct}%
                        </span>
                      </div>
                      {req.ni_saving_if_ss > 0 && (
                        <Badge variant="green">
                          NI saving: {formatCurrency(req.ni_saving_if_ss)}/mo if salary sacrifice
                        </Badge>
                      )}
                    </div>
                    {req.notes && (
                      <p className="text-xs text-cream-muted mt-2 italic">&ldquo;{req.notes}&rdquo;</p>
                    )}
                    {req.nmwWarning && (
                      <NmwWarningBox
                        warning={req.nmwWarning}
                        overridden={!!overrides[req.id]}
                        onToggle={() => toggleOverride(req.id)}
                        label="Approving this as salary sacrifice would breach the NMW floor."
                      />
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                    <button
                      onClick={() => approvePension(req.id, "salary_sacrifice")}
                      disabled={busy === req.id || (req.nmwWarning !== null && !overrides[req.id])}
                      className="bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {busy === req.id ? "…" : "Approve with SS"}
                    </button>
                    <button
                      onClick={() => approvePension(req.id, "standard")}
                      disabled={busy === req.id}
                      className="border border-white/10 text-cream px-4 py-2 rounded-lg text-xs font-semibold hover:bg-surface-hover transition-colors disabled:opacity-50"
                    >
                      Approve standard
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "ewa" && (
        <div className="space-y-3">
          {ewaRequests.length === 0 ? (
            <Card>
              <p className="text-sm text-cream-muted">
                No pending wage access requests.
              </p>
            </Card>
          ) : (
            ewaRequests.map((req) => (
              <Card key={req.id}>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-cream">
                      {req.employee?.name ?? "Unknown employee"}
                    </p>
                    <p className="text-xs text-cream-muted">{req.employee?.email}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs">
                      <div>
                        <span className="text-cream-muted">Requested </span>
                        <span className="text-cream font-mono font-semibold">
                          {formatCurrency(req.amount)}
                        </span>
                      </div>
                      <div>
                        <span className="text-cream-muted">Fee </span>
                        <span className="text-cream font-mono">
                          {formatCurrency(req.fee)}
                        </span>
                      </div>
                      <div>
                        <span className="text-cream-muted">Total deduction </span>
                        <span className="text-cream font-mono">
                          {formatCurrency(req.amount + req.fee)}
                        </span>
                      </div>
                    </div>
                    {req.nmwWarning && (
                      <NmwWarningBox
                        warning={req.nmwWarning}
                        overridden={!!overrides[req.id]}
                        onToggle={() => toggleOverride(req.id)}
                        label="This deduction would push take-home below the NMW floor for the pay period."
                      />
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => approveEWA(req.id)}
                      disabled={busy === req.id || (req.nmwWarning !== null && !overrides[req.id])}
                      className="bg-green text-background px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {busy === req.id ? "…" : "Approve"}
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function NmwWarningBox({
  warning,
  overridden,
  onToggle,
  label,
}: {
  warning: NmwWarning;
  overridden: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/5 p-3 space-y-2">
      <div className="flex items-start gap-2">
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5">
          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-red-400">Minimum wage check failed</p>
          <p className="text-xs text-cream/70 mt-0.5">{label}</p>
          <p className="text-xs text-cream-muted mt-2 font-mono">
            Effective £{warning.effective_hourly.toFixed(2)}/hr vs £{warning.applicable_rate.toFixed(2)}/hr floor
          </p>
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer pt-1 border-t border-red-500/20">
        <input
          type="checkbox"
          checked={overridden}
          onChange={onToggle}
          className="accent-red-500"
        />
        <span className="text-xs text-cream-muted">
          I acknowledge this may breach NMW and am approving anyway (employer liability).
        </span>
      </label>
    </div>
  );
}
