"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHLY_SALARY = 0;
const DAYS_IN_MONTH = 31;
const TODAY_DAY = new Date().getDate();
const EARNED_FRACTION = Math.min(TODAY_DAY / DAYS_IN_MONTH, 1);
const EARNED_SO_FAR = MONTHLY_SALARY * EARNED_FRACTION;
const MAX_DRAWDOWN = EARNED_SO_FAR * 0.5;

interface TeamRisk {
  team: string;
  using: number;
  totalDrawn: number;
  headcount: number;
}

type RiskLevel = "High" | "Medium" | "Low";

const TEAM_RISK_DATA: TeamRisk[] = [
  { team: "Engineering", using: 3, totalDrawn: 1240, headcount: 8 },
  { team: "Sales", using: 5, totalDrawn: 2890, headcount: 7 },
  { team: "Customer Success", using: 4, totalDrawn: 1980, headcount: 6 },
  { team: "Operations", using: 2, totalDrawn: 650, headcount: 5 },
  { team: "Marketing", using: 3, totalDrawn: 2100, headcount: 4 },
];

function getRiskLevel(using: number, headcount: number): RiskLevel {
  const rate = using / headcount;
  if (rate > 0.5) return "High";
  if (rate >= 0.3) return "Medium";
  return "Low";
}

// ─── Support Modal ────────────────────────────────────────────────────────────

interface SupportOption {
  id: string;
  title: string;
  desc: string;
}

const SUPPORT_OPTIONS: SupportOption[] = [
  {
    id: "olive",
    title: "Send Olive wellbeing check-in",
    desc: "Olive will proactively reach out with a supportive message and resources",
  },
  {
    id: "ifa",
    title: "Send IFA referral",
    desc: "Connect employees with a free Independent Financial Adviser",
  },
  {
    id: "eap",
    title: "Send EAP information",
    desc: "Share details about the Employee Assistance Programme and counselling services",
  },
];

function SupportModal({
  teamName,
  onClose,
}: {
  teamName: string;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sent, setSent] = useState(false);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">
            Offer financial support — {teamName}
          </h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-col items-center gap-3 py-12 px-6">
            <div className="w-12 h-12 bg-green-dim border border-green/20 rounded-full flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="#00E27A" className="w-6 h-6">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-green font-semibold text-sm">Support sent to {teamName}</p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <p className="text-sm text-cream-muted">
              Select one or more support options to send to the team.
            </p>
            {SUPPORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => toggle(opt.id)}
                className={`w-full text-left border rounded-xl p-4 transition-colors ${
                  selected.has(opt.id)
                    ? "border-coral/50 bg-coral-dim"
                    : "border-surface-border hover:border-coral/30"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-4 h-4 rounded border flex-shrink-0 mt-0.5 flex items-center justify-center ${
                      selected.has(opt.id)
                        ? "bg-coral border-coral"
                        : "border-surface-border"
                    }`}
                  >
                    {selected.has(opt.id) && (
                      <svg viewBox="0 0 10 8" fill="white" className="w-2.5 h-2.5">
                        <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-cream">{opt.title}</p>
                    <p className="text-xs text-cream-muted mt-0.5">{opt.desc}</p>
                  </div>
                </div>
              </button>
            ))}
            <button
              onClick={() => setSent(true)}
              disabled={selected.size === 0}
              className="w-full bg-coral text-white py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              Send to team
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Team Breakdown Modal ─────────────────────────────────────────────────────

function TeamBreakdownModal({
  team,
  onClose,
  onSupport,
}: {
  team: TeamRisk;
  onClose: () => void;
  onSupport: () => void;
}) {
  const avgDraw = team.using > 0 ? team.totalDrawn / team.using : 0;
  const employees = Array.from({ length: team.using }, (_, i) => ({
    name: `Employee ${i + 1}`,
    drawn: Math.round(avgDraw * (0.7 + Math.random() * 0.6)),
  }));
  const riskLevel = getRiskLevel(team.using, team.headcount);

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
          <div>
            <h2 className="text-base font-semibold text-cream">{team.team}</h2>
            <p className="text-xs text-cream-muted mt-0.5">
              {team.using} of {team.headcount} employees using EWA
            </p>
          </div>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-surface-border">
                <th className="text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider pb-2">
                  Employee
                </th>
                <th className="text-right text-xs font-medium text-cream-muted/70 uppercase tracking-wider pb-2">
                  Drawn this month
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {employees.map((emp) => (
                <tr key={emp.name}>
                  <td className="py-2.5 text-cream-muted">{emp.name}</td>
                  <td className="py-2.5 text-right font-mono text-cream">
                    £{emp.drawn.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {riskLevel === "High" && (
            <button
              onClick={() => {
                onClose();
                onSupport();
              }}
              className="w-full bg-coral text-white py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Offer financial support →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EWAPage() {
  const [requested, setRequested] = useState(false);
  const [amount, setAmount] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<TeamRisk | null>(null);
  const [supportTeam, setSupportTeam] = useState<TeamRisk | null>(null);

  const handleRequest = () => {
    if (!amount || Number(amount) <= 0) return;
    setRequested(true);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-cream">Earned Wage Access</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Let employees draw up to 50% of earned salary before payday — at no cost to them.
        </p>
      </div>

      {/* Payment processing banner */}
      <div className="bg-surface border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 text-sm">⚡</span>
        <div>
          <p className="text-sm font-semibold text-cream">Payment processing is coming soon</p>
          <p className="text-xs text-cream-muted mt-0.5 leading-relaxed">
            Approved EWA requests currently require manual bank transfer to the employee.
            We&apos;ll notify you when instant Faster Payments is available.
          </p>
        </div>
      </div>

      {/* Employer overview */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
            Drawn this month
          </p>
          <p className="text-3xl font-bold text-cream">£8,860</p>
          <p className="text-xs text-cream-muted mt-1.5">across all employees</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
            Employees using EWA
          </p>
          <p className="text-3xl font-bold text-cream">17</p>
          <p className="text-xs text-cream-muted mt-1.5">of 30 eligible</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
            Transaction fee cost
          </p>
          <p className="text-3xl font-bold text-coral">£25.50</p>
          <p className="text-xs text-cream-muted mt-1.5">£1.50 per withdrawal</p>
        </Card>
      </div>

      {/* How it works */}
      <div className="bg-surface-hover border border-surface-border rounded-xl p-5">
        <p className="text-sm font-semibold text-cream mb-4">How it works</p>
        <div className="grid grid-cols-4 gap-4">
          {[
            { step: "1", icon: "📅", text: "Employee checks their earned balance based on days worked this month" },
            { step: "2", icon: "💸", text: "They request up to 50% of what they've already earned" },
            { step: "3", icon: "⚡", text: "Funds arrive in their account within minutes via Faster Payments" },
            { step: "4", icon: "✅", text: "The amount is deducted automatically from their next payslip" },
          ].map((s) => (
            <div key={s.step} className="text-center space-y-2">
              <div className="text-2xl">{s.icon}</div>
              <p className="text-xs text-cream-muted leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Employee view preview */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-semibold text-cream">Employee view preview</h2>
          <Badge variant="muted">What your team sees</Badge>
        </div>
        <div className="border border-surface-border rounded-xl p-6 max-w-sm bg-surface">
          <p className="text-xs text-cream-muted uppercase tracking-wider mb-1">
            Available to withdraw
          </p>
          <p className="text-4xl font-bold text-green mb-1">
            £{MAX_DRAWDOWN.toFixed(2)}
          </p>
          <p className="text-xs text-cream-muted mb-6">
            50% of £{EARNED_SO_FAR.toFixed(2)} earned so far this month ({TODAY_DAY} of{" "}
            {DAYS_IN_MONTH} days)
          </p>

          <div className="h-2 bg-surface-hover rounded-full overflow-hidden mb-6">
            <div
              className="h-full bg-green rounded-full"
              style={{ width: `${EARNED_FRACTION * 100}%` }}
            />
          </div>

          {!requested ? (
            <div className="space-y-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm">
                  £
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-surface-hover border border-surface-border rounded-lg pl-7 pr-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
                />
              </div>
              <button
                onClick={handleRequest}
                className="w-full bg-green text-background font-semibold rounded-lg py-2.5 text-sm hover:opacity-90 transition-opacity"
              >
                Request withdrawal
              </button>
            </div>
          ) : (
            <div className="text-center space-y-2 py-2">
              <div className="w-10 h-10 bg-green-dim rounded-full flex items-center justify-center mx-auto">
                <svg viewBox="0 0 20 20" fill="#00E27A" className="w-5 h-5">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-green font-semibold text-sm">£{amount} on its way!</p>
              <p className="text-cream-muted text-xs">
                Arrives within minutes. Deducted from next payslip.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Team risk analysis */}
      <div>
        <h2 className="text-sm font-semibold text-cream mb-3">Team risk analysis</h2>
        <div className="border border-surface-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="border-b border-surface-border bg-surface-hover">
                {["Team", "Using EWA", "Total drawn", "Avg drawn", "Risk level", ""].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {TEAM_RISK_DATA.map((t) => {
                const risk = getRiskLevel(t.using, t.headcount);
                const avgDraw = t.using > 0 ? t.totalDrawn / t.using : 0;
                const isHigh = risk === "High";
                return (
                  <tr
                    key={t.team}
                    onClick={() => setSelectedTeam(t)}
                    className={`border-b border-surface-border last:border-0 cursor-pointer transition-colors ${
                      isHigh
                        ? "bg-coral-dim/20 hover:bg-coral-dim/30"
                        : "hover:bg-surface-hover"
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        {isHigh && (
                          <Flag size={14} className="text-coral flex-shrink-0" />
                        )}
                        <span className={`font-medium ${isHigh ? "text-coral" : "text-cream"}`}>
                          {t.team}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-cream-muted">
                      {t.using} / {t.headcount}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream">
                      £{t.totalDrawn.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-cream-muted">
                      £{Math.round(avgDraw).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          risk === "High" ? "coral" : risk === "Medium" ? "yellow" : "green"
                        }
                      >
                        {risk}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {isHigh && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSupportTeam(t);
                          }}
                          className="text-xs text-coral hover:underline font-medium"
                        >
                          Offer support
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Why offer EWA */}
      <div className="bg-coral-dim border border-coral/20 rounded-xl p-5">
        <p className="text-sm font-semibold text-cream mb-1">Why offer EWA?</p>
        <p className="text-sm text-cream-muted">
          Companies offering earned wage access see{" "}
          <strong className="text-cream">40% lower turnover</strong> among hourly workers and
          report it as the #1 retention tool when switching from weekly to monthly payroll.
        </p>
      </div>

      {/* Modals */}
      {selectedTeam && (
        <TeamBreakdownModal
          team={selectedTeam}
          onClose={() => setSelectedTeam(null)}
          onSupport={() => setSupportTeam(selectedTeam)}
        />
      )}
      {supportTeam && (
        <SupportModal
          teamName={supportTeam.team}
          onClose={() => setSupportTeam(null)}
        />
      )}
    </div>
  );
}
