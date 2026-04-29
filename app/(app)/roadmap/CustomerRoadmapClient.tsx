"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronUp, Check, Clock, Zap, Calendar } from "lucide-react";

interface RoadmapItem {
  key: string;
  title: string;
  desc: string;
  status: "live" | "building" | "next" | "planned";
  category: "Payroll" | "Benefits" | "Pensions" | "AI" | "Employee" | "Employer" | "Platform";
}

const STATUS_META: Record<RoadmapItem["status"], { label: string; icon: React.ElementType; cls: string }> = {
  live: { label: "Live", icon: Check, cls: "bg-green-dim text-green border-green/20" },
  building: { label: "Building now", icon: Zap, cls: "bg-coral-dim text-coral border-coral/30" },
  next: { label: "Up next", icon: Clock, cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  planned: { label: "Planned", icon: Calendar, cls: "bg-surface-hover text-cream-muted border-surface-border" },
};

const CAT_COLORS: Record<RoadmapItem["category"], string> = {
  Payroll: "text-coral",
  Benefits: "text-green",
  Pensions: "text-amber-400",
  AI: "text-purple-400",
  Employee: "text-blue-400",
  Employer: "text-pink-400",
  Platform: "text-cream-muted",
};

const ITEMS: RoadmapItem[] = [
  // LIVE
  { key: "payroll-report", title: "Payroll report & confirmation", desc: "8-section payroll report with pension changes, EWA deductions, and confirmation checklist.", status: "live", category: "Payroll" },
  { key: "pension-tracker", title: "Pension tracker & projections", desc: "See all your pension pots in one place. Retirement projections with adjustable age slider.", status: "live", category: "Pensions" },
  { key: "pension-requests", title: "Pension change requests", desc: "Employees can request pension increases. Admins approve with salary sacrifice or standard.", status: "live", category: "Pensions" },
  { key: "ewa-requests", title: "Earned wage access", desc: "Employees can request early access to earned wages. NMW compliance check built in.", status: "live", category: "Employee" },
  { key: "benefits-marketplace", title: "Benefits marketplace", desc: "Health insurance, cycle-to-work, EV schemes, dental, wellbeing — browse and compare.", status: "live", category: "Benefits" },
  { key: "custom-benefits", title: "Custom employer benefits", desc: "Admins can add their own benefit tiles with click-through tracking.", status: "live", category: "Benefits" },
  { key: "discounts", title: "Employee discounts", desc: "Curated UK discounts from Tesco, ASOS, Deliveroo, PureGym, and more.", status: "live", category: "Employee" },
  { key: "ada-ai", title: "Ada AI assistant", desc: "Ask UK employment law, NI, payroll, and HR questions. Instant answers.", status: "live", category: "AI" },
  { key: "olive-wellbeing", title: "Olive wellbeing companion", desc: "Confidential mental health support for employees. Free resources and IFA matching.", status: "live", category: "AI" },
  { key: "financial-health", title: "Financial health score", desc: "0-80 score based on pension, salary sacrifice, and EWA usage. Olive nudges if low.", status: "live", category: "Employee" },
  { key: "magic-invites", title: "Magic link invites", desc: "One-click employee onboarding via email magic links. No passwords needed.", status: "live", category: "Platform" },
  { key: "feedback-widget", title: "In-app feedback", desc: "Floating feedback button on every page. Categorised submissions emailed to the team.", status: "live", category: "Platform" },

  // BUILDING
  { key: "staffology", title: "Real payroll processing", desc: "Staffology integration for live RTI submissions, auto-enrolment, and payslip generation.", status: "building", category: "Payroll" },
  { key: "faster-payments", title: "Instant EWA payments", desc: "Faster Payments for earned wage access — money in the employee's account in minutes.", status: "building", category: "Employee" },
  { key: "stripe-live", title: "Live billing", desc: "Stripe live mode so customers can self-serve subscribe, upgrade, and manage billing.", status: "building", category: "Platform" },

  // UP NEXT
  { key: "eap-integration", title: "Employee Assistance Programme", desc: "Integrated EAP with 24/7 counselling, legal advice, and manager support.", status: "next", category: "Benefits" },
  { key: "salary-sacrifice", title: "Salary sacrifice schemes", desc: "Cycle-to-work, EV, and tech salary sacrifice with automated payroll deductions.", status: "next", category: "Benefits" },
  { key: "benchmarking-live", title: "Live salary benchmarking", desc: "Compare your salaries against real UK market data by role, region, and industry.", status: "next", category: "Employer" },
  { key: "time-management", title: "Time & attendance", desc: "Holiday requests, absence tracking, clock-in/out, and overtime calculations.", status: "next", category: "Employee" },
  { key: "payslips", title: "Digital payslips", desc: "Employees receive payslips in their portal after each payroll run.", status: "next", category: "Payroll" },
  { key: "org-chart", title: "Team org chart", desc: "Visual organisation chart auto-generated from your employee and department data.", status: "next", category: "Employer" },

  // PLANNED
  { key: "recognition", title: "Recognition & rewards", desc: "Peer-to-peer recognition points, manager shoutouts, and reward redemption.", status: "planned", category: "Employee" },
  { key: "virtual-gp", title: "Virtual GP appointments", desc: "On-demand GP consultations for employees — no NHS wait times.", status: "planned", category: "Benefits" },
  { key: "expense-claims", title: "Expense claims", desc: "Submit, approve, and reimburse expenses — integrated with payroll.", status: "planned", category: "Employer" },
  { key: "candidate-tracking", title: "Hiring & ATS", desc: "Job postings, applicant tracking, interview scheduling, and offer management.", status: "planned", category: "Employer" },
  { key: "mobile-app", title: "Native mobile app", desc: "iOS and Android apps for employees — push notifications, payslips, and EWA on the go.", status: "planned", category: "Platform" },
  { key: "api-access", title: "Public API", desc: "REST API for integrating Paply data with your own tools and workflows.", status: "planned", category: "Platform" },
  { key: "accountant-portal", title: "Accountant portal", desc: "White-label portal for accountant partners to manage multiple clients.", status: "planned", category: "Platform" },
  { key: "advanced-reports", title: "Advanced analytics", desc: "Custom reports, board packs, and cost forecasting dashboards.", status: "planned", category: "Employer" },
  { key: "ai-builder", title: "AI workflow builder", desc: "Describe what you need in plain English — Paply builds your HR workflows, onboarding flows, and forms automatically.", status: "planned", category: "AI" },
];

interface Props {
  voteCounts: Record<string, number>;
  myVotes: string[];
}

export default function CustomerRoadmapClient({ voteCounts: initialCounts, myVotes: initialMyVotes }: Props) {
  const [voteCounts, setVoteCounts] = useState(initialCounts);
  const [myVotes, setMyVotes] = useState(new Set(initialMyVotes));
  const [voting, setVoting] = useState<string | null>(null);
  const [filter, setFilter] = useState<RoadmapItem["status"] | "all">("all");

  async function toggleVote(key: string) {
    setVoting(key);
    try {
      const res = await fetch("/api/roadmap/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_key: key }),
      });
      const data = await res.json();
      if (data.voted) {
        setMyVotes((prev) => new Set(prev).add(key));
        setVoteCounts((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
      } else {
        setMyVotes((prev) => { const n = new Set(prev); n.delete(key); return n; });
        setVoteCounts((prev) => ({ ...prev, [key]: Math.max(0, (prev[key] ?? 0) - 1) }));
      }
    } catch {
      // silent
    } finally {
      setVoting(null);
    }
  }

  const filtered = filter === "all" ? ITEMS : ITEMS.filter((i) => i.status === filter);

  // Sort: building > next > planned > live, then by vote count desc
  const statusOrder: Record<RoadmapItem["status"], number> = { building: 0, next: 1, planned: 2, live: 3 };
  const sorted = [...filtered].sort((a, b) => {
    const so = statusOrder[a.status] - statusOrder[b.status];
    if (so !== 0) return so;
    return (voteCounts[b.key] ?? 0) - (voteCounts[a.key] ?? 0);
  });

  const liveCount = ITEMS.filter((i) => i.status === "live").length;
  const buildingCount = ITEMS.filter((i) => i.status === "building").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Product roadmap</h1>
        <p className="text-sm text-cream-muted mt-1">
          See what we&apos;re building and vote on what matters most to you. Your votes directly shape our priorities.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-surface border border-surface-border rounded-xl p-4">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Live now</p>
          <p className="text-2xl font-bold text-green font-display">{liveCount}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-4">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Building</p>
          <p className="text-2xl font-bold text-coral font-display">{buildingCount}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-4">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Your votes</p>
          <p className="text-2xl font-bold text-cream font-display">{myVotes.size}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-4">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Total features</p>
          <p className="text-2xl font-bold text-cream-muted font-display">{ITEMS.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(["all", "building", "next", "planned", "live"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
              filter === f
                ? "bg-coral text-white"
                : "bg-surface text-cream-muted border border-surface-border hover:text-cream"
            }`}
          >
            {f === "all" ? `All (${ITEMS.length})` : `${STATUS_META[f].label} (${ITEMS.filter((i) => i.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Items */}
      <div className="space-y-3">
        {sorted.map((item, i) => {
          const meta = STATUS_META[item.status];
          const Icon = meta.icon;
          const votes = voteCounts[item.key] ?? 0;
          const hasVoted = myVotes.has(item.key);
          const isVoting = voting === item.key;

          return (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.02 }}
              className="bg-surface border border-surface-border rounded-xl p-4 flex items-start gap-4"
            >
              {/* Vote button */}
              <button
                onClick={() => toggleVote(item.key)}
                disabled={isVoting}
                className={`flex flex-col items-center gap-0.5 min-w-[44px] py-1.5 rounded-lg border transition-colors flex-shrink-0 ${
                  hasVoted
                    ? "bg-coral-dim border-coral/30 text-coral"
                    : "bg-surface-hover border-surface-border text-cream-muted hover:text-cream hover:border-white/20"
                }`}
              >
                <ChevronUp size={16} strokeWidth={hasVoted ? 3 : 2} />
                <span className="text-xs font-bold">{votes}</span>
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="text-sm font-semibold text-cream">{item.title}</p>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase rounded-full border px-2 py-0.5 ${meta.cls}`}>
                    <Icon size={10} />
                    {meta.label}
                  </span>
                  <span className={`text-[9px] font-semibold ${CAT_COLORS[item.category]}`}>
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-cream-muted leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-surface border border-surface-border rounded-xl p-5 text-center">
        <p className="text-sm text-cream mb-1">Got a feature idea?</p>
        <p className="text-xs text-cream-muted">
          Use the feedback button in the bottom-right corner or email{" "}
          <a href="mailto:hello@paply.io" className="text-coral hover:underline">hello@paply.io</a>
        </p>
      </div>
    </div>
  );
}
