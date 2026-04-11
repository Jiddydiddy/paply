"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface PendingChange {
  id: string;
  employee_name: string;
  ni_number: string | null;
  current_pct: number;
  new_pct: number;
  salary_sacrifice: boolean;
  effective_date: string | null;
}

interface Props {
  orgName: string;
  provider: string | null;
  providerRef: string | null;
  providerEmail: string | null;
  pending: PendingChange[];
}

const PROVIDER_NOTES: Record<string, { label: string; action: string }> = {
  NEST: {
    label: "NEST",
    action: "Upload this CSV at nestpensions.org.uk/employer",
  },
  "People's Pension": {
    label: "People's Pension",
    action:
      "Email to contributions@thepeoplespension.co.uk or upload at the employer portal.",
  },
  "Smart Pension": {
    label: "Smart Pension",
    action: "Upload at smartpension.co.uk/employer",
  },
  Cushon: {
    label: "Cushon",
    action: "Send via your Cushon employer dashboard",
  },
};

export default function PensionReportClient({
  orgName,
  provider,
  providerRef,
  providerEmail,
  pending,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function exportCsv() {
    if (pending.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/pension-report/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestIds: pending.map((p) => p.id),
          period: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to generate report.");
        return;
      }
      // Trigger download
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `paply-pension-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      // Reload so the pending list clears
      setTimeout(() => window.location.reload(), 500);
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  const providerNote = provider ? PROVIDER_NOTES[provider] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Pension provider report</h1>
        <p className="text-sm text-cream-muted mt-1">
          Send this to your pension provider when contribution rates change.
        </p>
      </div>

      {/* Config summary */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-cream-muted uppercase tracking-wider mb-1">Employer</p>
            <p className="text-cream">{orgName || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-cream-muted uppercase tracking-wider mb-1">Provider</p>
            <p className="text-cream">
              {provider ?? (
                <Link href="/settings" className="text-coral hover:underline">
                  Not set — configure in settings
                </Link>
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-cream-muted uppercase tracking-wider mb-1">Employer ref</p>
            <p className="text-cream font-mono text-xs">
              {providerRef ?? (
                <Link href="/settings" className="text-coral hover:underline text-sm">
                  Not set
                </Link>
              )}
            </p>
          </div>
        </div>
      </Card>

      {providerNote && (
        <div className="bg-coral-dim border border-coral/20 rounded-xl p-4 text-sm">
          <p className="text-coral font-semibold mb-1">{providerNote.label}</p>
          <p className="text-cream-muted">{providerNote.action}</p>
          {providerEmail && (
            <p className="text-cream-muted mt-1">
              Configured contact: <span className="text-cream">{providerEmail}</span>
            </p>
          )}
        </div>
      )}

      {/* Pending changes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-cream">
            Pending changes ({pending.length})
          </h2>
          <button
            onClick={exportCsv}
            disabled={busy || pending.length === 0}
            className="bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {busy ? "Generating…" : "Download CSV & mark submitted"}
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-3">
            {error}
          </p>
        )}

        <Card noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Employee", "NI number", "Previous %", "New %", "Salary sacrifice", "Effective date"].map((h) => (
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
                {pending.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-cream-muted text-sm">
                      No pending changes. Approvals will appear here once you&apos;ve actioned them.
                    </td>
                  </tr>
                ) : (
                  pending.map((p) => (
                    <tr key={p.id} className="border-b border-surface-border/50 last:border-0">
                      <td className="px-5 py-4 text-sm text-cream">{p.employee_name}</td>
                      <td className="px-5 py-4 text-xs text-cream-muted font-mono">
                        {p.ni_number ?? "—"}
                      </td>
                      <td className="px-5 py-4 text-sm text-cream-muted font-mono">
                        {p.current_pct}%
                      </td>
                      <td className="px-5 py-4 text-sm text-coral font-mono font-semibold">
                        {p.new_pct}%
                      </td>
                      <td className="px-5 py-4">
                        {p.salary_sacrifice ? (
                          <Badge variant="green">Yes</Badge>
                        ) : (
                          <Badge variant="default">No</Badge>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-cream-muted">
                        {p.effective_date ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
