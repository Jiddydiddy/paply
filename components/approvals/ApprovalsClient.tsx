"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

interface PensionRequest {
  id: string;
  employee: { id: string; name: string; email: string; gross_salary: number } | null;
  current_pct: number;
  requested_pct: number;
  ni_saving_if_ss: number;
  notes: string | null;
  created_at: string;
}

interface EWARequest {
  id: string;
  employee: { id: string; name: string; email: string } | null;
  amount: number;
  fee: number;
  notes: string | null;
  created_at: string;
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
        body: JSON.stringify({ type: "ewa", id }),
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
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                    <button
                      onClick={() => approvePension(req.id, "salary_sacrifice")}
                      disabled={busy === req.id}
                      className="bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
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
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => approveEWA(req.id)}
                      disabled={busy === req.id}
                      className="bg-green text-background px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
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
