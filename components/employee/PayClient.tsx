"use client";

import { createContext, useContext, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText, X, ExternalLink, Bell } from "lucide-react";

// ─── Exported types ───────────────────────────────────────────────────────────

export interface PayClientRequest {
  id: string;
  type: "pension" | "ewa";
  status: string;
  primary_amount: string;
  secondary: string;
  created_at: string;
  effective_date: string | null;
}

export interface PayClientNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  url: string | null;
  read_at: string | null;
  created_at: string;
}

export interface PayClientData {
  first_name: string;
  gross_annual: number;
  monthly_gross: number;
  employee_pension_pct: number;
  employer_pension_pct: number;
  salary_sacrifice_enabled: boolean;
  financial_health_score: number;
  score_breakdown: {
    pension: number;
    salary_sacrifice: number;
    ewa: number;
    ewa_count_90d: number;
  };
  max_drawdown: number;
  earned_so_far: number;
  today_day: number;
  days_in_month: number;
  next_pay_date: string;
  ewa_enabled: boolean;
  pension_requests: PayClientRequest[];
  ewa_requests: PayClientRequest[];
  notifications: PayClientNotification[];
}

interface Props {
  data: PayClientData;
}

type Tab = "payslips" | "tax" | "financial-health";

// ─── React context so subcomponents can read the data without prop drilling ─

const PayDataCtx = createContext<PayClientData | null>(null);

function useData(): PayClientData {
  const ctx = useContext(PayDataCtx);
  if (!ctx) throw new Error("PayClient subcomponents must be wrapped in PayDataCtx.Provider");
  return ctx;
}

// ─── Financial health score helpers ──────────────────────────────────────────

interface ScoreFactor {
  label: string;
  score: number;
  max: number;
  explanation: string;
}

function buildScoreFactors(data: PayClientData): ScoreFactor[] {
  const pct = data.employee_pension_pct;
  const ssOn = data.salary_sacrifice_enabled;
  const ewaCount = data.score_breakdown.ewa_count_90d;
  return [
    {
      label: "Pension contributions",
      score: data.score_breakdown.pension,
      max: 30,
      explanation:
        pct >= 8
          ? `You're contributing ${pct}% to your pension — excellent.`
          : pct > 0
          ? `You're contributing ${pct}% to your pension. Increasing to 8%+ unlocks the full score.`
          : "You're not currently contributing to a pension. Even 5% meaningfully improves your retirement outlook.",
    },
    {
      label: "Salary sacrifice participation",
      score: data.score_breakdown.salary_sacrifice,
      max: 20,
      explanation: ssOn
        ? "You're using salary sacrifice — this reduces your NI and income tax bill."
        : "You're not using salary sacrifice. Ask your HR admin if it's available — it can meaningfully reduce your tax bill.",
    },
    {
      label: "EWA usage",
      score: data.score_breakdown.ewa,
      max: 30,
      explanation:
        ewaCount === 0
          ? "Great — you haven't needed to draw wages early this quarter. Suggests a healthy buffer."
          : ewaCount <= 2
          ? `You've drawn early wages ${ewaCount} time${ewaCount === 1 ? "" : "s"} in the last 90 days. Try to keep it occasional.`
          : `You've drawn early wages ${ewaCount} times in the last 90 days. Olive has free resources if you'd like to talk it through.`,
    },
  ];
}

const MAX_SCORE = 80;

// ─── ScoreGauge ───────────────────────────────────────────────────────────────

function ScoreGauge({ score, max }: { score: number; max: number }) {
  const r = 60;
  const circ = Math.PI * r;
  const pct = score / max;
  const filled = pct * circ;
  const color = pct >= 0.7 ? "#00E27A" : pct >= 0.45 ? "#FF9500" : "#FF4D3D";
  return (
    <svg width="160" height="95" viewBox="0 0 160 95">
      <path d={`M ${80 - r} 80 A ${r} ${r} 0 0 1 ${80 + r} 80`} fill="none" stroke="#1A1F26" strokeWidth="12" strokeLinecap="round" />
      <path d={`M ${80 - r} 80 A ${r} ${r} 0 0 1 ${80 + r} 80`} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${filled} ${circ}`} />
      <text x="80" y="72" textAnchor="middle" fill="#F4F3EF" fontSize="28" fontWeight="bold" fontFamily="sans-serif">{score}</text>
      <text x="80" y="88" textAnchor="middle" fill="#9A9891" fontSize="10" fontFamily="sans-serif">out of {max}</text>
    </svg>
  );
}

// ─── IFA questionnaire modal ──────────────────────────────────────────────────

const IFA_NEEDS = ["Pension planning", "Mortgage advice", "Investment guidance", "Tax planning", "Retirement planning"];

function IFAModal({ onClose }: { onClose: () => void }) {
  const [location, setLocation] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [contact, setContact] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function toggleNeed(n: string) {
    setNeeds((prev) => prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]);
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-md max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Free IFA Access</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors"><X size={18} /></button>
        </div>
        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-12 px-6">
            <div className="text-4xl">✅</div>
            <p className="text-cream font-semibold">You&apos;re matched!</p>
            <p className="text-sm text-cream-muted text-center">We&apos;ll match you with a vetted IFA within 2 working days.</p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. London" className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-cream placeholder:text-cream-muted focus:outline-none focus:border-green/50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">What do you need help with?</label>
              <div className="space-y-2">
                {IFA_NEEDS.map((n) => (
                  <label key={n} className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={needs.includes(n)} onChange={() => toggleNeed(n)} className="accent-green" />
                    <span className="text-sm text-cream-muted">{n}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Preferred contact</label>
              <div className="flex gap-4">
                {["Phone", "Email", "Video call"].map((m) => (
                  <label key={m} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="ifa-contact" value={m} checked={contact === m} onChange={() => setContact(m)} className="accent-green" />
                    <span className="text-sm text-cream-muted">{m}</span>
                  </label>
                ))}
              </div>
            </div>
            <button onClick={() => setSubmitted(true)} className="w-full bg-green text-background font-semibold py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity">
              Match me with an IFA
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Pension request modal ────────────────────────────────────────────────────

function PensionRequestModal({ onClose }: { onClose: () => void }) {
  const [pct, setPct] = useState("5");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    const num = Number(pct);
    if (!num || num <= 0 || num > 100) {
      setError("Please enter a valid percentage between 0 and 100.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/employee/pension-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requested_employee_pct: num, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit request.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Request pension change</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors"><X size={18} /></button>
        </div>
        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-10 px-6 text-center">
            <div className="w-12 h-12 bg-green-dim border border-green/20 rounded-full flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="#00E27A" className="w-6 h-6">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-green font-semibold">Request submitted</p>
            <p className="text-sm text-cream-muted leading-relaxed">
              Your HR admin will review and approve. You'll get an email once it's confirmed.
            </p>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">New contribution percentage</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={pct}
                  onChange={(e) => setPct(e.target.value)}
                  className="w-full bg-surface border border-surface-border rounded-lg px-3 pr-8 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm">%</span>
              </div>
              <p className="text-[11px] text-cream-muted/70 mt-1">
                UK auto-enrolment minimum is 5% employee + 3% employer.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Anything you'd like your HR admin to know…"
                className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
              />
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
              {submitting ? "Submitting…" : "Submit request"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── EWA modal ────────────────────────────────────────────────────────────────

function EWAModal({ onClose }: { onClose: () => void }) {
  const data = useData();
  const maxDrawdown = data.max_drawdown;
  const earnedSoFar = data.earned_so_far;
  const today = data.today_day;
  const daysInMonth = data.days_in_month;
  const earnedFraction = Math.min(today / daysInMonth, 1);

  const [amount, setAmount] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleRequest() {
    const num = Number(amount);
    if (!num || num <= 0 || num > maxDrawdown) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/employee/ewa-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_requested: num }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit request.");
        return;
      }
      setConfirmed(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Early Wage Access</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors"><X size={18} /></button>
        </div>

        {confirmed ? (
          <div className="flex flex-col items-center gap-3 py-10 px-6 text-center">
            <div className="w-12 h-12 bg-green-dim border border-green/20 rounded-full flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="#00E27A" className="w-6 h-6">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-green font-semibold">Request being processed</p>
            <p className="text-sm text-cream-muted leading-relaxed">
              Funds typically arrive via Faster Payments within minutes.
            </p>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div>
              <p className="text-xs text-cream-muted uppercase tracking-wider mb-1">Available to withdraw</p>
              <p className="text-3xl font-bold text-green">£{maxDrawdown.toFixed(2)}</p>
              <p className="text-xs text-cream-muted mt-1">
                50% of £{earnedSoFar.toFixed(2)} earned so far ({today} of {daysInMonth} days)
              </p>
            </div>

            <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
              <div className="h-full bg-green rounded-full" style={{ width: `${earnedFraction * 100}%` }} />
            </div>

            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Amount to withdraw</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm">£</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  max={maxDrawdown}
                  placeholder="0.00"
                  className="w-full bg-surface border border-surface-border rounded-lg pl-7 pr-3 py-2.5 text-cream text-sm outline-none focus:border-green/40"
                />
              </div>
            </div>

            <p className="text-xs text-cream-muted">
              £1.50 transaction fee. Amount deducted from next payslip.
            </p>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              onClick={handleRequest}
              disabled={submitting || !amount || Number(amount) <= 0 || Number(amount) > maxDrawdown}
              className="w-full bg-green text-background font-semibold rounded-lg py-2.5 text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              {submitting ? "Submitting…" : "Request withdrawal"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Financial health tab ─────────────────────────────────────────────────────

const FREE_RESOURCES = [
  {
    name: "MoneyHelper",
    desc: "Free government money guidance",
    url: "https://www.moneyhelper.org.uk",
    emoji: "🏛️",
  },
  {
    name: "StepChange",
    desc: "Free debt advice charity",
    url: "https://www.stepchange.org",
    emoji: "🤝",
  },
  {
    name: "Citizens Advice",
    desc: "Benefits and financial rights",
    url: "https://www.citizensadvice.org.uk",
    emoji: "⚖️",
  },
];

function FinancialHealthTab() {
  const data = useData();
  const factors = buildScoreFactors(data);
  const totalScore = data.financial_health_score;
  const [showIFA, setShowIFA] = useState(false);
  const [showPension, setShowPension] = useState(false);
  return (
    <div className="space-y-5">
      {/* Score */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 text-center">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-3">Financial Health Score</p>
        <div className="flex justify-center">
          <ScoreGauge score={totalScore} max={MAX_SCORE} />
        </div>
        <p className="text-xs text-cream-muted mt-2">
          {totalScore >= 60 ? "Good — keep it up!" : totalScore >= 40 ? "There's room to improve" : "Some areas need attention"}
        </p>
      </div>

      {/* Current pension snapshot */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-3">Your pension right now</p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">You</p>
            <p className="font-display text-xl font-bold text-cream">{data.employee_pension_pct}%</p>
          </div>
          <div>
            <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Employer</p>
            <p className="font-display text-xl font-bold text-cream">{data.employer_pension_pct}%</p>
          </div>
          <div>
            <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Sal sac</p>
            <p className="font-display text-xl font-bold text-cream">
              {data.salary_sacrifice_enabled ? "Yes" : "No"}
            </p>
          </div>
        </div>
      </div>

      {/* Pension change CTA */}
      <button
        onClick={() => setShowPension(true)}
        className="w-full bg-surface border border-white/5 rounded-2xl p-4 text-left hover:border-coral/30 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-cream">Request a pension change</p>
            <p className="text-xs text-cream-muted mt-0.5">Adjust how much you contribute each month</p>
          </div>
          <span className="text-coral text-sm">→</span>
        </div>
      </button>

      {showPension && <PensionRequestModal onClose={() => setShowPension(false)} />}

      {/* Score breakdown */}
      <div className="space-y-3">
        <p className="text-xs font-medium text-cream-muted uppercase tracking-wider">Score breakdown</p>
        {factors.map((factor) => (
          <div key={factor.label} className="bg-surface rounded-2xl border border-white/5 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-cream">{factor.label}</p>
              <span className="text-sm font-bold text-cream">{factor.score}<span className="text-cream-muted font-normal text-xs">/{factor.max}</span></span>
            </div>
            <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden mb-2">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(factor.score / factor.max) * 100}%`,
                  backgroundColor: factor.score / factor.max >= 0.7 ? "#00E27A" : factor.score / factor.max >= 0.45 ? "#FF9500" : "#FF4D3D",
                }}
              />
            </div>
            <p className="text-xs text-cream-muted leading-relaxed">{factor.explanation}</p>
          </div>
        ))}
      </div>

      {/* Free resources */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-cream-muted uppercase tracking-wider">Free resources</p>
        {FREE_RESOURCES.map((r) => (
          <a
            key={r.name}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4 hover:border-white/10 transition-colors"
          >
            <span className="text-xl flex-shrink-0">{r.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream">{r.name}</p>
              <p className="text-xs text-cream-muted">{r.desc}</p>
            </div>
            <ExternalLink size={14} className="text-cream-muted flex-shrink-0" />
          </a>
        ))}
      </div>

      {/* Speak to IFA */}
      <button
        onClick={() => setShowIFA(true)}
        className="w-full bg-green text-background font-semibold rounded-xl py-3 text-sm hover:opacity-90 transition-opacity"
      >
        💰 Speak to a free IFA
      </button>

      {showIFA && <IFAModal onClose={() => setShowIFA(false)} />}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function PayClient({ data }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("financial-health");
  const [showEWA, setShowEWA] = useState(false);

  const tabs: { key: Tab; label: string }[] = [
    { key: "payslips", label: "Payslips" },
    { key: "tax", label: "Tax year" },
    { key: "financial-health", label: "Financial health" },
  ];

  const grossAnnual = data.gross_annual;
  const monthlyGross = data.monthly_gross;
  const nextPayDate = new Date(data.next_pay_date);
  const nextPayLabel = nextPayDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  });
  const currentMonthLabel = new Date().toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const unreadNotifications = data.notifications.filter((n) => !n.read_at);
  const allRequests = [...data.pension_requests, ...data.ewa_requests].sort(
    (a, b) => (b.created_at > a.created_at ? 1 : -1)
  );

  return (
    <PayDataCtx.Provider value={data}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="px-4 pt-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4 gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold text-cream mb-1">Pay</h1>
            <p className="text-sm text-cream-muted">Your salary, payslips &amp; deductions</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {unreadNotifications.length > 0 && (
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-surface border border-white/10 flex items-center justify-center">
                  <Bell size={16} className="text-cream" />
                </div>
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-coral rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadNotifications.length}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Notifications strip */}
        {unreadNotifications.length > 0 && (
          <div className="mb-4 space-y-2">
            {unreadNotifications.slice(0, 2).map((n) => (
              <a
                key={n.id}
                href={n.url ?? "#"}
                className="block bg-surface border border-white/5 rounded-xl p-4 hover:border-coral/30 transition-colors"
              >
                <p className="text-sm font-semibold text-cream">{n.title}</p>
                {n.body && <p className="text-xs text-cream-muted mt-1">{n.body}</p>}
              </a>
            ))}
          </div>
        )}

        {/* Annual salary card */}
        <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4">
          <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">Annual Gross Salary</p>
          <p className="font-display text-4xl font-bold text-cream mb-3">
            £{grossAnnual.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <span className="inline-flex items-center px-3 py-1 bg-white/5 rounded-full text-xs text-cream-muted font-medium">
            Full time · Permanent
          </span>
        </div>

        {/* Current month card */}
        <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-4">
          <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">{currentMonthLabel}</p>
          <p className="font-display text-3xl font-bold text-cream mb-1">
            £{monthlyGross.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-cream-muted mb-3">Estimated gross · next payday {nextPayLabel}</p>
          <div className="border-t border-white/5 pt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-cream-muted">Employee pension</span>
              <span className="text-cream font-mono">{data.employee_pension_pct}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-cream-muted">Employer pension</span>
              <span className="text-cream font-mono">{data.employer_pension_pct}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-cream-muted">Salary sacrifice</span>
              <span className="text-cream">{data.salary_sacrifice_enabled ? "On" : "Off"}</span>
            </div>
          </div>
        </div>

        {/* Earned wage access — full-width card, impossible to miss */}
        {data.ewa_enabled && (
          <div className="relative w-full text-left bg-green-dim border border-green/30 rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-[10px] text-green font-bold uppercase tracking-widest">
                    Earned wage access
                  </p>
                  <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-2 py-0.5 uppercase tracking-wider">
                    Coming soon
                  </span>
                </div>
                <p className="font-display text-2xl font-bold text-cream">
                  £{data.max_drawdown.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-cream-muted mt-0.5">
                  Available to withdraw now · {data.today_day} of {data.days_in_month} days earned
                </p>
              </div>
              <span
                className="flex-shrink-0 bg-green/40 text-background font-semibold px-4 py-2 rounded-xl text-xs cursor-not-allowed opacity-60"
                title="Early wage access is being set up for your organisation — available soon."
              >
                Request →
              </span>
            </div>
            <p className="text-[10px] text-cream-muted/70 mt-2">
              Early wage access is being set up for your organisation — available soon.
            </p>
          </div>
        )}

        {/* My requests — always visible, not buried in a tab */}
        {allRequests.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold text-cream-muted uppercase tracking-widest">
                My requests
              </h2>
              <span className="text-[10px] text-cream-muted">
                {allRequests.filter((r) => r.status === "pending").length} pending
              </span>
            </div>
            <div className="bg-surface rounded-2xl border border-white/5 divide-y divide-white/5">
              {allRequests.slice(0, 4).map((r) => (
                <RequestRow key={`${r.type}-${r.id}`} request={r} />
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-surface-hover rounded-xl p-1 mb-4">
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === key
                  ? "bg-surface text-cream shadow-sm"
                  : "text-cream-muted hover:text-cream"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "payslips" && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-semibold text-cream">Payslips</h2>
            </div>
            <div className="bg-surface rounded-2xl border border-white/5 p-6 text-center">
              <div className="w-10 h-10 rounded-full bg-background border border-white/5 flex items-center justify-center mx-auto mb-3">
                <FileText size={16} className="text-cream-muted" strokeWidth={1.5} />
              </div>
              <p className="text-sm text-cream">No payslips yet</p>
              <p className="text-xs text-cream-muted mt-1">
                Your first payslip will appear here after your next payroll run on {nextPayLabel}.
              </p>
            </div>

            {/* My requests */}
            {allRequests.length > 0 && (
              <div className="mt-6">
                <h2 className="font-display font-semibold text-cream mb-3">My requests</h2>
                <div className="bg-surface rounded-2xl border border-white/5 divide-y divide-white/5">
                  {allRequests.slice(0, 6).map((r) => (
                    <RequestRow key={`${r.type}-${r.id}`} request={r} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "tax" && (
          <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-6">
            <p className="text-xs text-cream-muted uppercase tracking-widest mb-4">
              This tax year (estimated)
            </p>
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-cream-muted">Annual gross</span>
                <span className="text-sm text-cream font-semibold font-mono">
                  £{grossAnnual.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-cream-muted">Your pension</span>
                <span className="text-sm text-cream font-semibold font-mono">
                  {data.employee_pension_pct}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-cream-muted">Employer pension</span>
                <span className="text-sm text-cream font-semibold font-mono">
                  {data.employer_pension_pct}%
                </span>
              </div>
            </div>
            <p className="text-xs text-cream-muted/70 mb-3">
              Full tax breakdown (Income Tax, NI, take-home) will appear here once payroll has run for this tax year.
            </p>
            <button
              disabled
              className="w-full flex items-center justify-center gap-2 border border-white/10 text-cream-muted rounded-xl py-2.5 text-sm font-semibold opacity-50 cursor-not-allowed"
            >
              <Download size={14} />
              P60 available after tax year end
            </button>
          </div>
        )}

        {activeTab === "financial-health" && <FinancialHealthTab />}

        {/* EWA Modal */}
        {showEWA && <EWAModal onClose={() => setShowEWA(false)} />}
      </motion.div>
    </PayDataCtx.Provider>
  );
}

// ─── Request row ──────────────────────────────────────────────────────────────

function RequestRow({ request }: { request: PayClientRequest }) {
  const statusLabel = (() => {
    if (request.type === "pension") {
      if (request.status === "pending") return { text: "Pending admin", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" };
      if (request.status === "approved_ss") return { text: "Approved (sal sac)", color: "text-green bg-green-dim border-green/20" };
      if (request.status === "approved_no_ss") return { text: "Approved", color: "text-green bg-green-dim border-green/20" };
      return { text: request.status, color: "text-cream-muted bg-surface-hover border-surface-border" };
    }
    if (request.status === "pending") return { text: "Pending admin", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" };
    if (request.status === "approved") return { text: "Approved", color: "text-green bg-green-dim border-green/20" };
    if (request.status === "paid") return { text: "Paid", color: "text-green bg-green-dim border-green/20" };
    if (request.status === "rejected") return { text: "Rejected", color: "text-red-400 bg-red-500/10 border-red-500/20" };
    return { text: request.status, color: "text-cream-muted bg-surface-hover border-surface-border" };
  })();

  return (
    <div className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-cream">
          {request.type === "pension" ? "Pension change" : "Wage access"}
          <span className="text-cream-muted font-normal ml-2">{request.primary_amount}</span>
        </p>
        <p className="text-[11px] text-cream-muted mt-0.5">{request.secondary}</p>
      </div>
      <span className={`text-[10px] font-semibold rounded-full border px-2 py-0.5 whitespace-nowrap ${statusLabel.color}`}>
        {statusLabel.text}
      </span>
    </div>
  );
}
