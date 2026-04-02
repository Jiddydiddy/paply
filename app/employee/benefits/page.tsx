"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

const enrolledBenefits = [
  {
    emoji: "🏦",
    title: "Pension Scheme",
    subtitle: "5% employer match",
  },
  {
    emoji: "🏥",
    title: "Private Healthcare",
    subtitle: "Bupa family plan",
  },
  {
    emoji: "🛡️",
    title: "Death in Service",
    subtitle: "4x annual salary",
  },
];

const availableBenefits = [
  {
    emoji: "🚴",
    title: "Cycle to Work",
    subtitle: "Save up to 42% on a bike",
  },
  {
    emoji: "💪",
    title: "Gym Membership",
    subtitle: "£30/month subsidy",
  },
];

export default function BenefitsPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      {/* Header */}
      <div className="mb-2">
        <h1 className="font-display text-3xl font-bold text-cream leading-tight">
          Benefits &amp;
          <br />
          Wellness.
        </h1>
      </div>

      <div className="flex items-center gap-3 mb-2">
        <span className="bg-coral-dim text-coral text-[10px] font-bold uppercase px-3 py-1 rounded-full">
          PREMIUM MEMBER
        </span>
      </div>

      <p className="text-sm text-cream-muted mb-2">
        Employee Discounts · Exclusive Access
      </p>

      {/* Enrolled Benefits */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
        Enrolled Benefits
      </p>

      <div className="space-y-3 mb-2">
        {enrolledBenefits.map((benefit) => (
          <div
            key={benefit.title}
            className="bg-surface rounded-2xl border border-white/5 p-4 flex items-center gap-3"
          >
            <span className="text-2xl flex-shrink-0">{benefit.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream">{benefit.title}</p>
              <p className="text-xs text-cream-muted mt-0.5">{benefit.subtitle}</p>
            </div>
            <span className="px-2 py-0.5 bg-green/10 text-green text-[10px] font-bold uppercase rounded-full flex-shrink-0">
              ACTIVE
            </span>
          </div>
        ))}
      </div>

      {/* Available to Enrol */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
        Available to Enrol
      </p>

      <div className="space-y-3">
        {availableBenefits.map((benefit) => (
          <div
            key={benefit.title}
            className="bg-surface rounded-2xl border border-white/5 p-4 flex items-center gap-3"
          >
            <span className="text-2xl flex-shrink-0">{benefit.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream">{benefit.title}</p>
              <p className="text-xs text-cream-muted mt-0.5">{benefit.subtitle}</p>
            </div>
            <button className="px-3 py-1 bg-coral rounded-xl text-xs font-semibold text-white flex-shrink-0">
              ENROL NOW
            </button>
          </div>
        ))}
      </div>

      {/* Floating help button */}
      <button className="fixed bottom-20 right-4 w-12 h-12 bg-coral rounded-full flex items-center justify-center shadow-lg z-40">
        <MessageCircle size={20} className="text-white" strokeWidth={2} />
      </button>
    </motion.div>
  );
}
