"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Briefcase, PiggyBank } from "lucide-react";

export interface PensionRow {
  id: string;
  provider_name: string;
  pension_type: "workplace" | "personal" | "sipp" | "stakeholder";
  account_reference: string | null;
  current_value: number | null;
  monthly_contribution: number;
  start_date: string | null;
  notes: string | null;
  updated_at: string | null;
  read_only: boolean;
}

export interface PensionsClientData {
  first_name: string;
  workplace: PensionRow;
  personal: PensionRow[];
  total_value: number;
  total_monthly: number;
}

interface Props {
  data: PensionsClientData;
}

function formatCurrency(n: number | null): string {
  if (n === null || n === undefined) return "—";
  return `£${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const TYPE_LABELS: Record<PensionRow["pension_type"], string> = {
  workplace: "Workplace",
  personal: "Personal",
  sipp: "SIPP",
  stakeholder: "Stakeholder",
};

export default function PensionsClient({ data }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [valuationTarget, setValuationTarget] = useState<PensionRow | null>(null);

  const allPots = [data.workplace, ...data.personal];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      <div className="mb-5">
        <h1 className="font-display text-3xl font-bold text-cream mb-1">Pensions</h1>
        <p className="text-sm text-cream-muted">
          All your pension pots in one place — workplace, personal, SIPPs.
        </p>
      </div>

      {/* Total */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">Total pension wealth</p>
        <p className="font-display text-4xl font-bold text-cream mb-1">
          {formatCurrency(data.total_value || null)}
        </p>
        <p className="text-xs text-cream-muted">
          Across {allPots.length} pot{allPots.length === 1 ? "" : "s"} · {formatCurrency(data.total_monthly)}/month going in
        </p>
      </div>

      {/* Add button */}
      <button
        onClick={() => setShowAdd(true)}
        className="w-full bg-coral text-white font-semibold rounded-xl py-3 text-sm hover:opacity-90 transition-opacity mb-5 flex items-center justify-center gap-2"
      >
        <Plus size={16} />
        Add a pension pot
      </button>

      {/* Pots list */}
      <div className="space-y-3">
        {allPots.map((pot) => (
          <PensionCard
            key={pot.id}
            pot={pot}
            onUpdateValue={() => setValuationTarget(pot)}
          />
        ))}
      </div>

      {showAdd && <AddPensionModal onClose={() => setShowAdd(false)} />}
      {valuationTarget && (
        <ValuationModal
          pension={valuationTarget}
          onClose={() => setValuationTarget(null)}
        />
      )}
    </motion.div>
  );
}

// ─── Pension card ─────────────────────────────────────────────────────────────

function PensionCard({
  pot,
  onUpdateValue,
}: {
  pot: PensionRow;
  onUpdateValue: () => void;
}) {
  const Icon = pot.pension_type === "workplace" ? Briefcase : PiggyBank;
  const accent = pot.pension_type === "workplace" ? "text-coral" : "text-green";
  const bg = pot.pension_type === "workplace" ? "bg-coral-dim border-coral/30" : "bg-green-dim border-green/30";

  return (
    <div className="bg-surface rounded-2xl border border-white/5 p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${bg}`}>
          <Icon size={18} className={accent} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold text-cream truncate">{pot.provider_name}</p>
            <span className="text-[9px] font-semibold text-cream-muted uppercase tracking-wider bg-surface-hover border border-surface-border rounded-full px-2 py-0.5">
              {TYPE_LABELS[pot.pension_type]}
            </span>
          </div>
          {pot.account_reference && (
            <p className="text-[11px] text-cream-muted font-mono">{pot.account_reference}</p>
          )}
          {pot.notes && <p className="text-[11px] text-cream-muted mt-0.5">{pot.notes}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5">
        <div>
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-0.5">Current value</p>
          <p className="text-sm font-bold text-cream font-mono">
            {pot.current_value !== null ? formatCurrency(pot.current_value) : "Not set"}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-0.5">Monthly in</p>
          <p className="text-sm font-bold text-cream font-mono">
            {formatCurrency(pot.monthly_contribution)}
          </p>
        </div>
      </div>

      {!pot.read_only && (
        <button
          onClick={onUpdateValue}
          className="w-full mt-3 border border-white/10 text-cream rounded-lg py-2 text-xs font-semibold hover:bg-surface-hover transition-colors"
        >
          Update value
        </button>
      )}
      {pot.read_only && (
        <p className="text-[10px] text-cream-muted/70 mt-3 text-center">
          Value comes from your payroll provider — update via HR if needed.
        </p>
      )}
    </div>
  );
}

// ─── Add pension modal ────────────────────────────────────────────────────────

function AddPensionModal({ onClose }: { onClose: () => void }) {
  const [providerName, setProviderName] = useState("");
  const [pensionType, setPensionType] = useState<"personal" | "sipp" | "stakeholder">("personal");
  const [accountReference, setAccountReference] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [monthly, setMonthly] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!providerName.trim()) {
      setError("Provider name is required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/employee/pensions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider_name: providerName.trim(),
          pension_type: pensionType,
          account_reference: accountReference.trim() || null,
          current_value: currentValue ? Number(currentValue) : null,
          monthly_contribution: monthly ? Number(monthly) : 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to add pension.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Add a pension pot</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Provider</label>
            <input
              type="text"
              value={providerName}
              onChange={(e) => setProviderName(e.target.value)}
              placeholder="e.g. Vanguard, Hargreaves Lansdown"
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Type</label>
            <select
              value={pensionType}
              onChange={(e) => setPensionType(e.target.value as "personal" | "sipp" | "stakeholder")}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
            >
              <option value="personal">Personal pension</option>
              <option value="sipp">SIPP</option>
              <option value="stakeholder">Stakeholder</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Account reference (optional)</label>
            <input
              type="text"
              value={accountReference}
              onChange={(e) => setAccountReference(e.target.value)}
              placeholder="e.g. SIPP-12345"
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Current value (£)</label>
              <input
                type="number"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                placeholder="0.00"
                className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Monthly in (£)</label>
              <input
                type="number"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                placeholder="0.00"
                className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
              />
            </div>
          </div>
          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-coral text-white font-semibold rounded-lg py-2.5 text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {submitting ? "Adding…" : "Add pension"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Valuation modal ──────────────────────────────────────────────────────────

function ValuationModal({
  pension,
  onClose,
}: {
  pension: PensionRow;
  onClose: () => void;
}) {
  const [value, setValue] = useState(pension.current_value?.toString() ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
      setError("Enter a non-negative amount.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/employee/pensions/${pension.id}/valuation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: num }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Update {pension.provider_name}</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Latest value (£)</label>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="0.00"
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-base outline-none focus:border-coral/40"
              autoFocus
            />
            <p className="text-[11px] text-cream-muted/70 mt-1">
              We&apos;ll save this as a snapshot so you can track growth over time.
            </p>
          </div>
          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-coral text-white font-semibold rounded-lg py-2.5 text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {submitting ? "Saving…" : "Save new value"}
          </button>
        </div>
      </div>
    </div>
  );
}
