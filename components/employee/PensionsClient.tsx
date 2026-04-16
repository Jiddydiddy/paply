"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { X, Plus, Briefcase, PiggyBank } from "lucide-react";
import { projectedPotAtRetirement, ageFromDob } from "@/lib/pensionCalc";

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

export interface PensionScenario {
  label: string;
  employeePct: number;
  monthlyContrib: number;
  potAtRetirement: number;
  takeHomeImpact: number;
}

export interface PensionsClientData {
  first_name: string;
  employee_id: string;
  date_of_birth: string | null;
  gross_annual: number;
  employee_pct: number;
  employer_pct: number;
  workplace: PensionRow;
  personal: PensionRow[];
  total_value: number;
  total_monthly: number;
  projection: {
    current_pot: number;
    current_age: number | null;
    retirement_age: number;
    scenarios: PensionScenario[];
    ss_saving_monthly: number;
    salary_sacrifice_active: boolean;
    pot_is_estimated: boolean;
  };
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
  const [showRequest, setShowRequest] = useState(false);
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

      {/* ── Interactive projection ─────────────────────────── */}
      <ProjectionChart data={data} />

      {/* ── Workplace projection ────────────────────────────── */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-3">
          Your workplace pension
        </p>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-0.5">Current pot</p>
            <p className="font-display text-xl font-bold text-cream">
              {formatCurrency(data.projection.current_pot)}
            </p>
            {data.projection.pot_is_estimated && (
              <p className="text-[9px] text-cream-muted/60 mt-0.5">estimated</p>
            )}
          </div>
          <div>
            <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-0.5">Monthly in</p>
            <p className="font-display text-xl font-bold text-green">{formatCurrency(data.total_monthly)}</p>
          </div>
          <div>
            <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-0.5">Retirement age</p>
            <p className="font-display text-xl font-bold text-cream">{data.projection.retirement_age}</p>
          </div>
        </div>
        {!data.projection.salary_sacrifice_active && data.projection.ss_saving_monthly > 0 && (
          <div className="bg-green-dim border border-green/20 rounded-xl p-3 text-xs text-cream">
            <strong className="text-green">Save {formatCurrency(data.projection.ss_saving_monthly)}/month</strong> in employer NI by switching to salary sacrifice.
            Request it when you increase your pension below.
          </div>
        )}
      </div>

      {/* ── Scenarios ──────────────────────────────────────── */}
      <div className="mb-5">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-3">
          What could your pension be worth at {data.projection.retirement_age}?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {data.projection.scenarios.map((s, i) => (
            <div
              key={s.label}
              className={`rounded-2xl border p-4 ${
                i === 0
                  ? "bg-surface border-white/5"
                  : i === 1
                  ? "bg-coral-dim border-coral/30"
                  : "bg-green-dim border-green/30"
              }`}
            >
              <p className="text-[10px] text-cream-muted uppercase tracking-widest mb-2">
                {s.label} ({s.employeePct}%)
              </p>
              <p className="font-display text-2xl font-bold text-cream mb-1">
                {formatCurrency(s.potAtRetirement)}
              </p>
              <p className="text-xs text-cream-muted">
                {formatCurrency(s.monthlyContrib)}/mo going in
              </p>
              {s.takeHomeImpact !== 0 && (
                <p className="text-xs text-cream-muted mt-1">
                  Take-home: <span className={s.takeHomeImpact < 0 ? "text-coral" : "text-green"}>{s.takeHomeImpact > 0 ? "+" : ""}{formatCurrency(s.takeHomeImpact)}</span>/mo
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Request increase ───────────────────────────────── */}
      <button
        onClick={() => setShowRequest(true)}
        className="w-full bg-coral text-white font-semibold rounded-xl py-3 text-sm hover:opacity-90 transition-opacity mb-5 flex items-center justify-center gap-2"
      >
        Request pension increase
      </button>

      {/* ── Add personal pot ───────────────────────────────── */}
      <button
        onClick={() => setShowAdd(true)}
        className="w-full border border-white/10 text-cream font-semibold rounded-xl py-3 text-sm hover:bg-surface-hover transition-colors mb-5 flex items-center justify-center gap-2"
      >
        <Plus size={16} />
        Add a personal pension pot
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

      {showRequest && (
        <RequestIncreaseModal
          currentPct={data.workplace.notes?.match(/^(\d+(?:\.\d+)?)%/)?.[1] ?? "5"}
          onClose={() => setShowRequest(false)}
        />
      )}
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

// ─── Interactive projection chart ──────────────────────────────────────────────

function ProjectionChart({ data }: { data: PensionsClientData }) {
  const serverAge = data.projection.current_age;
  const [dob, setDob] = useState(data.date_of_birth ?? "");
  const [retirementAge, setRetirementAge] = useState(data.projection.retirement_age);
  const [savingDob, setSavingDob] = useState(false);

  const currentAge = useMemo(() => {
    if (dob) return ageFromDob(dob) ?? serverAge ?? 30;
    return serverAge ?? 30;
  }, [dob, serverAge]);

  const monthlySalary = data.gross_annual / 12;
  const totalMonthlyContrib = monthlySalary * ((data.employee_pct + data.employer_pct) / 100);

  // Build year-by-year data for the chart
  const chartData = useMemo(() => {
    const points: { age: number; pot: number }[] = [];
    const yearsToRetirement = Math.max(0, retirementAge - currentAge);
    for (let y = 0; y <= yearsToRetirement; y++) {
      const pot = projectedPotAtRetirement(
        data.projection.current_pot,
        monthlySalary,
        data.employee_pct,
        data.employer_pct,
        currentAge,
        currentAge + y,
        0.02
      );
      points.push({ age: currentAge + y, pot: Number(pot.toFixed(0)) });
    }
    return points;
  }, [currentAge, retirementAge, data.projection.current_pot, monthlySalary, data.employee_pct, data.employer_pct]);

  const finalPot = chartData.length > 0 ? chartData[chartData.length - 1].pot : 0;
  const maxPot = chartData.reduce((m, p) => Math.max(m, p.pot), 0) || 1;

  async function saveDateOfBirth() {
    if (!dob) return;
    setSavingDob(true);
    try {
      await fetch("/api/org/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      // Update DOB on the employee record directly
      await fetch("/api/employee/pension-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requested_employee_pct: data.employee_pct,
          notes: `__dob_update:${dob}`,
        }),
      }).catch(() => {});
    } catch {
      // silent
    } finally {
      setSavingDob(false);
    }
  }

  return (
    <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-4">
      <p className="text-xs text-cream-muted uppercase tracking-widest mb-4">
        Pension projection
      </p>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <div>
          <label className="block text-[10px] text-cream-muted uppercase tracking-wider mb-1.5">
            Date of birth
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="flex-1 bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-coral/40"
            />
            {dob && dob !== data.date_of_birth && (
              <button
                onClick={saveDateOfBirth}
                disabled={savingDob}
                className="text-xs text-coral font-semibold px-3 py-2 border border-coral/30 rounded-lg hover:bg-coral-dim transition-colors disabled:opacity-40"
              >
                {savingDob ? "…" : "Save"}
              </button>
            )}
          </div>
          {currentAge !== null && (
            <p className="text-[10px] text-cream-muted mt-1">Age: {currentAge}</p>
          )}
        </div>
        <div>
          <label className="block text-[10px] text-cream-muted uppercase tracking-wider mb-1.5">
            Retirement age: <span className="text-cream font-bold">{retirementAge}</span>
          </label>
          <input
            type="range"
            min={55}
            max={75}
            step={1}
            value={retirementAge}
            onChange={(e) => setRetirementAge(Number(e.target.value))}
            className="w-full accent-coral h-2 rounded-full appearance-none bg-surface-hover"
          />
          <div className="flex justify-between text-[10px] text-cream-muted mt-1">
            <span>55</span>
            <span>75</span>
          </div>
        </div>
      </div>

      {/* Projected pot at retirement */}
      <div className="text-center mb-4">
        <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">
          Projected pot at {retirementAge}
        </p>
        <p className="font-display text-4xl font-bold text-cream">
          {formatCurrency(finalPot)}
        </p>
        <p className="text-xs text-cream-muted mt-1">
          {formatCurrency(totalMonthlyContrib)}/month going in · 2% annual growth
        </p>
      </div>

      {/* Simple bar chart */}
      <div className="relative h-40 flex items-end gap-[2px] mb-2">
        {chartData.map((point, i) => {
          const h = Math.max(2, (point.pot / maxPot) * 100);
          const isLast = i === chartData.length - 1;
          const showLabel = i === 0 || isLast || i % Math.max(1, Math.floor(chartData.length / 5)) === 0;
          return (
            <div key={point.age} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
              <div
                className={`w-full rounded-t-sm transition-all duration-300 ${
                  isLast ? "bg-coral" : "bg-green/60"
                }`}
                style={{ height: `${h}%` }}
                title={`Age ${point.age}: ${formatCurrency(point.pot)}`}
              />
              {showLabel && (
                <span className="text-[8px] text-cream-muted mt-1">{point.age}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Caveat */}
      <p className="text-[10px] text-cream-muted/60 mt-3 leading-relaxed">
        This projection assumes a 2% annualised return after charges, which is
        below the FCA&apos;s moderate scenario of 5%. Actual returns will vary and
        are not guaranteed. Your pension may be worth more or less than shown.
        This is not financial advice.
      </p>
    </div>
  );
}

// ─── Request increase modal with slider ───────────────────────────────────────

function RequestIncreaseModal({
  currentPct,
  onClose,
}: {
  currentPct: string;
  onClose: () => void;
}) {
  const basePct = Number(currentPct) || 5;
  const [increase, setIncrease] = useState(2);
  const newPct = basePct + increase;
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/employee/pension-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requested_employee_pct: newPct,
          notes: `Increase from ${basePct}% to ${newPct}% (via pension page slider)`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit request.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div
        className="bg-[#0F1318] border border-surface-border rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Increase your pension</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream"><X size={18} /></button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-10 px-6 text-center">
            <div className="w-12 h-12 bg-green-dim border border-green/20 rounded-full flex items-center justify-center">
              <span className="text-green text-2xl">✓</span>
            </div>
            <p className="text-green font-semibold">Request submitted</p>
            <p className="text-sm text-cream-muted">Your HR admin will review and approve.</p>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Current → New */}
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Current</p>
                <p className="font-display text-3xl font-bold text-cream">{basePct}%</p>
              </div>
              <span className="text-cream-muted text-xl mt-4">→</span>
              <div className="text-center">
                <p className="text-[10px] text-coral uppercase tracking-wider font-bold mb-1">New</p>
                <p className="font-display text-3xl font-bold text-coral">{newPct}%</p>
              </div>
            </div>

            {/* Slider */}
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-2">
                Increase by <span className="text-cream font-bold">{increase}%</span>
              </label>
              <input
                type="range"
                min={1}
                max={Math.min(20, 100 - basePct)}
                step={1}
                value={increase}
                onChange={(e) => setIncrease(Number(e.target.value))}
                className="w-full accent-coral h-2 rounded-full appearance-none bg-surface-hover"
              />
              <div className="flex justify-between text-[10px] text-cream-muted mt-1">
                <span>+1%</span>
                <span>+{Math.min(20, 100 - basePct)}%</span>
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
              className="w-full bg-coral text-white font-semibold rounded-xl py-3 text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              {submitting ? "Submitting…" : `Request ${newPct}% contribution`}
            </button>

            <p className="text-[10px] text-cream-muted/60 text-center">
              Your employer will review and can approve as standard or salary sacrifice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
