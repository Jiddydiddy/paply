"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText, X, ExternalLink } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  ewaEnabled: boolean;
}

type Tab = "payslips" | "tax" | "financial-health";

// ─── Mock data ────────────────────────────────────────────────────────────────

const grossAnnual = 41400;
const currentMonth = "April 2025";
const currentGross = 3450;
const DAYS_IN_MONTH = 30;
const TODAY_DAY = new Date().getDate();
const EARNED_FRACTION = Math.min(TODAY_DAY / DAYS_IN_MONTH, 1);
const EARNED_SO_FAR = (grossAnnual / 12) * EARNED_FRACTION;
const MAX_DRAWDOWN = EARNED_SO_FAR * 0.5;

const recentPayslips = [
  { month: "March 2025", gross: "£3,450.00" },
  { month: "February 2025", gross: "£3,450.00" },
  { month: "January 2025", gross: "£3,450.00" },
];

// ─── Financial health score helpers ──────────────────────────────────────────

interface ScoreFactor {
  label: string;
  score: number;
  max: number;
  explanation: string;
}

// Mock: pension contributing 5%, no salary sacrifice, no EWA usage
const SCORE_FACTORS: ScoreFactor[] = [
  {
    label: "Pension contributions",
    score: 30,
    max: 40,
    explanation: "You're contributing 5% to your pension — good start. Consider increasing to 8%+ as your salary grows.",
  },
  {
    label: "Salary sacrifice participation",
    score: 10,
    max: 35,
    explanation: "You're not using salary sacrifice schemes (e.g. cycle-to-work or EV). These can meaningfully reduce your tax bill.",
  },
  {
    label: "EWA usage",
    score: 25,
    max: 25,
    explanation: "Great — you haven't needed to draw wages early this month. This suggests you have a healthy financial buffer.",
  },
];

const TOTAL_SCORE = SCORE_FACTORS.reduce((s, f) => s + f.score, 0);
const MAX_SCORE = SCORE_FACTORS.reduce((s, f) => s + f.max, 0);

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
  const [amount, setAmount] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleRequest() {
    const num = Number(amount);
    if (!num || num <= 0 || num > MAX_DRAWDOWN) return;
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
              <p className="text-3xl font-bold text-green">£{MAX_DRAWDOWN.toFixed(2)}</p>
              <p className="text-xs text-cream-muted mt-1">
                50% of £{EARNED_SO_FAR.toFixed(2)} earned so far ({TODAY_DAY} of {DAYS_IN_MONTH} days)
              </p>
            </div>

            <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
              <div className="h-full bg-green rounded-full" style={{ width: `${EARNED_FRACTION * 100}%` }} />
            </div>

            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Amount to withdraw</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm">£</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  max={MAX_DRAWDOWN}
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
              disabled={submitting || !amount || Number(amount) <= 0 || Number(amount) > MAX_DRAWDOWN}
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
  const [showIFA, setShowIFA] = useState(false);
  const [showPension, setShowPension] = useState(false);
  return (
    <div className="space-y-5">
      {/* Score */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 text-center">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-3">Financial Health Score</p>
        <div className="flex justify-center">
          <ScoreGauge score={TOTAL_SCORE} max={MAX_SCORE} />
        </div>
        <p className="text-xs text-cream-muted mt-2">
          {TOTAL_SCORE >= 60 ? "Good — keep it up!" : TOTAL_SCORE >= 40 ? "There's room to improve" : "Some areas need attention"}
        </p>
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
        {SCORE_FACTORS.map((factor) => (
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

export default function PayClient({ ewaEnabled }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("payslips");
  const [showEWA, setShowEWA] = useState(false);

  const tabs: { key: Tab; label: string }[] = [
    { key: "payslips", label: "Payslips" },
    { key: "tax", label: "Tax year" },
    { key: "financial-health", label: "Financial health" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-cream mb-1">Pay</h1>
          <p className="text-sm text-cream-muted">Your salary, payslips &amp; deductions</p>
        </div>
        {ewaEnabled && (
          <button
            onClick={() => setShowEWA(true)}
            className="bg-green text-background font-semibold px-4 py-2 rounded-xl text-sm hover:opacity-90 transition-opacity flex-shrink-0"
          >
            Early wage access
          </button>
        )}
      </div>

      {/* Annual salary card */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">Annual Gross Salary</p>
        <p className="font-display text-4xl font-bold text-cream mb-3">£{grossAnnual.toLocaleString()}.00</p>
        <span className="inline-flex items-center px-3 py-1 bg-white/5 rounded-full text-xs text-cream-muted font-medium">
          Full time · Permanent
        </span>
      </div>

      {/* Current month card */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">{currentMonth.toUpperCase()}</p>
        <p className="font-display text-3xl font-bold text-cream mb-3">£{currentGross.toLocaleString()}.00</p>
        <span className="inline-flex items-center px-3 py-1 bg-coral-dim text-coral text-xs font-bold rounded-full mb-4">
          £2.1K ANNUAL BONUS DUE
        </span>
        <div className="border-t border-white/5 pt-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-cream-muted">Income Tax</span>
            <span className="text-cream">-£689.00</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-cream-muted">National Insurance</span>
            <span className="text-cream">-£276.00</span>
          </div>
          <div className="border-t border-white/5 pt-2 flex items-center justify-between text-sm">
            <span className="text-cream font-semibold">Net Pay</span>
            <span className="text-cream font-semibold">£2,485.00</span>
          </div>
        </div>
      </div>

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
            <h2 className="font-display font-semibold text-cream">Recent Payslips</h2>
            <button className="text-xs text-coral font-semibold uppercase tracking-wider">View All</button>
          </div>
          <div className="bg-surface rounded-2xl border border-white/5 overflow-hidden">
            {recentPayslips.map((payslip, index) => (
              <div
                key={payslip.month}
                className={`flex items-center justify-between p-4 ${index < recentPayslips.length - 1 ? "border-b border-white/5" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-background rounded-lg flex items-center justify-center">
                    <FileText size={14} className="text-cream-muted" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm text-cream font-medium">{payslip.month}</p>
                    <p className="text-xs text-cream-muted">{payslip.gross}</p>
                  </div>
                </div>
                <button className="px-3 py-1 bg-coral-dim text-coral text-xs font-semibold rounded-lg">VIEW</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "tax" && (
        <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-6">
          <p className="text-xs text-cream-muted uppercase tracking-widest mb-4">Tax Year 2024/25</p>
          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-cream-muted">Total Earnings</span>
              <span className="text-sm text-cream font-semibold font-mono">£41,400.00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-cream-muted">Tax Paid</span>
              <span className="text-sm text-cream font-semibold font-mono">£8,268.00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-cream-muted">NI Paid</span>
              <span className="text-sm text-cream font-semibold font-mono">£3,312.00</span>
            </div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 border border-coral/40 text-coral rounded-xl py-2.5 text-sm font-semibold">
            <Download size={14} />
            Download P60
          </button>
        </div>
      )}

      {activeTab === "financial-health" && <FinancialHealthTab />}

      {/* EWA Modal */}
      {showEWA && <EWAModal onClose={() => setShowEWA(false)} />}
    </motion.div>
  );
}
