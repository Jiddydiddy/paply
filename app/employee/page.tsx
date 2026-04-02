"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bell,
  ChevronRight,
  Gift,
  Umbrella,
  Star,
  ArrowRight,
} from "lucide-react";

const name = "Sarah";
const nextPayDate = "25th April";
const payout = "£3,450.00";
const reward = "£45.00";
const daysOff = 12;
const points = 2340;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function EmployeeHomePage() {
  const greeting = getGreeting();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pt-4"
    >
      {/* Top bar — mobile only (desktop has sidebar) */}
      <div className="flex items-center justify-between mb-6 md:hidden">
        <span className="font-display font-bold text-xl text-cream">paply</span>
        <div className="relative">
          <Bell size={22} strokeWidth={1.75} className="text-cream-muted" />
          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-coral rounded-full flex items-center justify-center text-[9px] font-bold text-white">
            3
          </span>
        </div>
      </div>

      {/* Greeting */}
      <div className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-cream leading-tight">
          {greeting},{" "}
          <span className="text-coral">{name}</span> 👋
        </h1>
        <p className="text-xs uppercase tracking-widest text-cream-muted mt-1">
          Welcome back — here&apos;s your overview
        </p>
      </div>

      {/* Financial Hub + metrics — desktop: side by side */}
      <div className="md:grid md:grid-cols-3 md:gap-4 mb-4">

      {/* Financial Hub card */}
      <div className="relative bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4 md:mb-0 md:col-span-2">
        <span className="absolute top-4 right-4 bg-coral-dim text-coral text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
          PENDING
        </span>
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-1">
          Next Pay Date
        </p>
        <p className="font-display text-2xl font-bold text-cream mb-3">
          {nextPayDate}
        </p>
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-1">
          Est. Payout
        </p>
        <p className="font-display text-3xl font-bold text-green mb-4">
          {payout}
        </p>
        <Link
          href="/employee/pay"
          className="px-4 py-2 bg-coral rounded-xl text-sm font-semibold text-white inline-flex items-center gap-1.5"
        >
          View Details
          <ChevronRight size={14} />
        </Link>
      </div>

      {/* Two metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-1 gap-3 mb-4 md:mb-0">
        {/* Monthly Reward */}
        <div className="bg-surface rounded-2xl border border-white/5 p-4">
          <div className="w-9 h-9 rounded-full bg-green/10 flex items-center justify-center mb-3">
            <Gift size={18} className="text-green" strokeWidth={1.75} />
          </div>
          <p className="text-xs text-cream-muted mb-1">Monthly Reward</p>
          <p className="font-display text-xl font-bold text-green">{reward}</p>
        </div>

        {/* Time Off */}
        <div className="bg-surface rounded-2xl border border-white/5 p-4">
          <div className="w-9 h-9 rounded-full bg-coral-dim flex items-center justify-center mb-3">
            <Umbrella size={18} className="text-coral" strokeWidth={1.75} />
          </div>
          <p className="text-xs text-cream-muted mb-1">Time Off</p>
          <p className="font-display text-xl font-bold text-cream">
            {daysOff}
            <span className="text-sm text-cream-muted font-normal"> days left</span>
          </p>
        </div>
      </div>

      {/* close desktop grid */}
      </div>

      {/* Recognition points bar */}
      <Link
        href="/employee/rewards"
        className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4 mb-4"
      >
        <div className="w-10 h-10 rounded-full bg-amber-400/10 flex items-center justify-center flex-shrink-0">
          <Star size={18} className="text-amber-400 fill-amber-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-cream-muted uppercase tracking-widest leading-none mb-1">
            Recognition Points Earned
          </p>
          <p className="font-display text-lg font-bold text-cream">
            {points.toLocaleString()} pts
          </p>
        </div>
        <ArrowRight size={18} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
      </Link>

      {/* Quick action pills */}
      <div className="overflow-x-auto flex gap-2 pb-1 mb-6 -mx-4 px-4">
        {["Request Holiday", "View Last Payslip", "Submit Expense", "Book 1:1"].map(
          (action) => (
            <button
              key={action}
              className="flex-shrink-0 px-4 py-2 bg-surface border border-white/5 rounded-full text-sm text-cream-muted whitespace-nowrap"
            >
              {action}
            </button>
          )
        )}
      </div>

      {/* Company Culture section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-display font-bold text-cream">Company Culture</span>
          <Link
            href="/employee/surveys"
            className="text-xs text-coral font-semibold uppercase tracking-wider"
          >
            View All
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-2">
          {/* Weekly Check-in */}
          <Link
            href="/employee/surveys"
            className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4"
          >
            <span className="text-xl">📋</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-semibold text-cream">Weekly Check-In</span>
                <span className="px-1.5 py-0.5 bg-green/10 text-green text-[9px] font-bold uppercase rounded-full">
                  Active
                </span>
              </div>
              <p className="text-xs text-cream-muted">1 active survey available</p>
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </Link>

          {/* Recent Shoutout */}
          <Link
            href="/employee/recognition"
            className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4"
          >
            <span className="text-xl">🌟</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream mb-0.5">Recent Shoutout</p>
              <p className="text-xs text-cream-muted">Alex R. recognised you</p>
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </Link>

          {/* New Reward */}
          <Link
            href="/employee/rewards"
            className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4"
          >
            <span className="text-xl">🎁</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream mb-0.5">New Reward Available</p>
              <p className="text-xs text-cream-muted">£50 Amazon Voucher</p>
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
