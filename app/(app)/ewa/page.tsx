"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const MONTHLY_SALARY = 0; // would come from employee record
const DAYS_IN_MONTH = 31;
const TODAY_DAY = new Date().getDate();
const EARNED_FRACTION = Math.min(TODAY_DAY / DAYS_IN_MONTH, 1);
const EARNED_SO_FAR = MONTHLY_SALARY * EARNED_FRACTION;
const MAX_DRAWDOWN = EARNED_SO_FAR * 0.5;

export default function EWAPage() {
  const [requested, setRequested] = useState(false);
  const [amount, setAmount] = useState("");

  const handleRequest = () => {
    if (!amount || Number(amount) <= 0) return;
    setRequested(true);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-cream">Earned Wage Access</h1>
        <p className="text-sm text-cream-muted mt-0.5">Let employees draw up to 50% of earned salary before payday — at no cost to them.</p>
      </div>

      {/* Employer overview */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">Drawn this month</p>
          <p className="text-3xl font-bold text-cream">£0</p>
          <p className="text-xs text-cream-muted mt-1.5">across all employees</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">Employees using EWA</p>
          <p className="text-3xl font-bold text-cream">0</p>
          <p className="text-xs text-cream-muted mt-1.5">of {0} eligible</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">Transaction fee cost</p>
          <p className="text-3xl font-bold text-coral">£0</p>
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
          <p className="text-xs text-cream-muted uppercase tracking-wider mb-1">Available to withdraw</p>
          <p className="text-4xl font-bold text-green mb-1">£{MAX_DRAWDOWN.toFixed(2)}</p>
          <p className="text-xs text-cream-muted mb-6">50% of £{EARNED_SO_FAR.toFixed(2)} earned so far this month ({TODAY_DAY} of {DAYS_IN_MONTH} days)</p>

          <div className="h-2 bg-surface-hover rounded-full overflow-hidden mb-6">
            <div className="h-full bg-green rounded-full" style={{ width: `${EARNED_FRACTION * 100}%` }} />
          </div>

          {!requested ? (
            <div className="space-y-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm">£</span>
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
              <p className="text-cream-muted text-xs">Arrives within minutes. Deducted from next payslip.</p>
            </div>
          )}
        </div>
      </div>

      {/* Benefits callout */}
      <div className="bg-coral-dim border border-coral/20 rounded-xl p-5">
        <p className="text-sm font-semibold text-cream mb-1">Why offer EWA?</p>
        <p className="text-sm text-cream-muted">Companies offering earned wage access see <strong className="text-cream">40% lower turnover</strong> among hourly workers and report it as the #1 retention tool when switching from weekly to monthly payroll.</p>
      </div>
    </div>
  );
}
