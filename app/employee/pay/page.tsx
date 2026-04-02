"use client";

import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";

const grossAnnual = 41400;
const currentMonth = "April 2025";
const currentGross = 3450;

const recentPayslips = [
  { month: "March 2025", gross: "£3,450.00" },
  { month: "February 2025", gross: "£3,450.00" },
  { month: "January 2025", gross: "£3,450.00" },
];

export default function PayPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-cream mb-1">Pay</h1>
        <p className="text-sm text-cream-muted">
          Your salary, payslips &amp; deductions
        </p>
      </div>

      {/* Annual salary card */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">
          Annual Gross Salary
        </p>
        <p className="font-display text-4xl font-bold text-cream mb-3">
          £{grossAnnual.toLocaleString()}.00
        </p>
        <span className="inline-flex items-center px-3 py-1 bg-white/5 rounded-full text-xs text-cream-muted font-medium">
          Full time · Permanent
        </span>
      </div>

      {/* Current month card */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">
          {currentMonth.toUpperCase()}
        </p>
        <p className="font-display text-3xl font-bold text-cream mb-3">
          £{currentGross.toLocaleString()}.00
        </p>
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

      {/* Recent Payslips */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-cream">Recent Payslips</h2>
          <button className="text-xs text-coral font-semibold uppercase tracking-wider">
            View All
          </button>
        </div>

        <div className="bg-surface rounded-2xl border border-white/5 overflow-hidden">
          {recentPayslips.map((payslip, index) => (
            <div
              key={payslip.month}
              className={`flex items-center justify-between p-4 ${
                index < recentPayslips.length - 1 ? "border-b border-white/5" : ""
              }`}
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
              <button className="px-3 py-1 bg-coral-dim text-coral text-xs font-semibold rounded-lg">
                VIEW
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tax Year card */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5 mb-6">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-4">
          Tax Year 2024/25
        </p>

        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-cream-muted">Total Earnings</span>
            <span className="text-sm text-cream font-semibold">£41,400.00</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-cream-muted">Tax Paid</span>
            <span className="text-sm text-cream font-semibold">£8,268.00</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-cream-muted">NI Paid</span>
            <span className="text-sm text-cream font-semibold">£3,312.00</span>
          </div>
        </div>

        <button className="w-full flex items-center justify-center gap-2 border border-coral/40 text-coral rounded-xl py-2.5 text-sm font-semibold">
          <Download size={14} />
          Download P60
        </button>
      </div>
    </motion.div>
  );
}
