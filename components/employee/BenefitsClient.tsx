"use client";

import { motion } from "framer-motion";

interface CustomBenefit {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  url: string | null;
  category: string;
}

const enrolledBenefits = [
  { emoji: "🏦", title: "Pension Scheme", subtitle: "5% employer match", id: "pension" },
  { emoji: "🏥", title: "Private Healthcare", subtitle: "Bupa family plan", id: "health-insurance" },
  { emoji: "🛡️", title: "Death in Service", subtitle: "4x annual salary", id: "life-assurance" },
];

const availableBenefits = [
  { emoji: "🚴", title: "Cycle to Work", subtitle: "Save up to 42% on a bike", id: "cycle-to-work" },
  { emoji: "💪", title: "Gym Membership", subtitle: "£30/month subsidy", id: "gym" },
];

function trackClick(benefitId: string, benefitName: string, benefitType: string) {
  fetch("/api/employee/benefit-click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      benefit_type: benefitType,
      benefit_id: benefitId,
      benefit_name: benefitName,
    }),
  }).catch(() => {});
}

export default function EmployeeBenefitsClient({
  customBenefits,
}: {
  customBenefits: CustomBenefit[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      <div className="mb-2">
        <h1 className="font-display text-3xl font-bold text-cream leading-tight">
          Benefits &amp; Wellness
        </h1>
      </div>

      <p className="text-sm text-cream-muted mb-2">
        Employee perks · Exclusive access
      </p>

      {/* Enrolled */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
        Enrolled benefits
      </p>
      <div className="space-y-3 mb-2">
        {enrolledBenefits.map((b) => (
          <button
            key={b.id}
            onClick={() => trackClick(b.id, b.title, "standard")}
            className="w-full text-left bg-surface rounded-2xl border border-white/5 p-4 flex items-center gap-3 hover:border-coral/30 transition-colors"
          >
            <span className="text-2xl flex-shrink-0">{b.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream">{b.title}</p>
              <p className="text-xs text-cream-muted mt-0.5">{b.subtitle}</p>
            </div>
            <span className="px-2 py-0.5 bg-green/10 text-green text-[10px] font-bold uppercase rounded-full flex-shrink-0">
              Active
            </span>
          </button>
        ))}
      </div>

      {/* Available */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
        Available to enrol
      </p>
      <div className="space-y-3">
        {availableBenefits.map((b) => (
          <button
            key={b.id}
            onClick={() => trackClick(b.id, b.title, "standard")}
            className="w-full text-left bg-surface rounded-2xl border border-white/5 p-4 flex items-center gap-3 hover:border-coral/30 transition-colors"
          >
            <span className="text-2xl flex-shrink-0">{b.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream">{b.title}</p>
              <p className="text-xs text-cream-muted mt-0.5">{b.subtitle}</p>
            </div>
            <span className="px-3 py-1 bg-coral rounded-xl text-xs font-semibold text-white flex-shrink-0">
              Enrol
            </span>
          </button>
        ))}
      </div>

      {/* Custom benefits (employer-added) */}
      {customBenefits.length > 0 && (
        <>
          <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
            Company perks
          </p>
          <div className="space-y-3">
            {customBenefits.map((b) => (
              <a
                key={b.id}
                href={b.url ?? "#"}
                target={b.url ? "_blank" : undefined}
                rel={b.url ? "noopener noreferrer" : undefined}
                onClick={() => trackClick(b.id, b.name, "custom")}
                className="block bg-surface rounded-2xl border border-white/5 p-4 hover:border-coral/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl flex-shrink-0">{b.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-cream">{b.name}</p>
                    {b.description && (
                      <p className="text-xs text-cream-muted mt-0.5">{b.description}</p>
                    )}
                  </div>
                  <span className="text-[10px] text-cream-muted/70 uppercase tracking-wider flex-shrink-0">
                    {b.category}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
