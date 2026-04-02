"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";

const activities = [
  {
    id: 1,
    icon: "🎁",
    desc: "Reward redeemed: £50 Amazon Voucher",
    points: -500,
    time: "Today, 2:14pm",
    type: "redeem",
  },
  {
    id: 2,
    icon: "🌟",
    desc: "Alex R. sent you a shoutout",
    points: +25,
    time: "Today, 11:30am",
    type: "earn",
  },
  {
    id: 3,
    icon: "📋",
    desc: "Company Survey: Q2 Wellness Check-In completed",
    points: +50,
    time: "Yesterday",
    type: "earn",
  },
  {
    id: 4,
    icon: "🏆",
    desc: "Monthly recognition bonus awarded",
    points: +100,
    time: "Apr 1",
    type: "earn",
  },
  {
    id: 5,
    icon: "💸",
    desc: "NI savings credit applied",
    points: +75,
    time: "Mar 28",
    type: "earn",
  },
];

export default function ActivityPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold text-cream">Activity</h1>
        <button>
          <Search size={20} strokeWidth={1.75} className="text-cream-muted" />
        </button>
      </div>

      {/* Points summary card */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">
          Your Points
        </p>
        <p className="font-display text-4xl font-bold text-cream mb-3">2,340 pts</p>
        <div className="flex items-center">
          <span className="text-xs text-green font-semibold">+12% this month</span>
          <span className="text-xs text-cream-muted ml-4">Leaderboard rank: #4</span>
        </div>
      </div>

      {/* Recent Activity */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
        Recent Activity
      </p>

      <div className="space-y-2">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="bg-surface rounded-2xl border border-white/5 p-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-background rounded-xl flex items-center justify-center text-lg flex-shrink-0">
              {activity.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-cream leading-snug">{activity.desc}</p>
              <p className="text-xs text-cream-muted mt-0.5">{activity.time}</p>
            </div>
            <span
              className={`text-sm font-bold flex-shrink-0 ${
                activity.points > 0 ? "text-green" : "text-coral"
              }`}
            >
              {activity.points > 0 ? `+${activity.points}` : activity.points}
            </span>
          </div>
        ))}
      </div>

      {/* NI Savings card */}
      <div className="bg-coral-dim border border-coral/20 rounded-2xl p-5 mt-4 mb-4">
        <p className="text-xs font-bold text-coral uppercase tracking-wider mb-1">
          NI Savings Optimisation
        </p>
        <p className="font-display text-xl font-bold text-cream mb-3">
          You could save £1,240 this year
        </p>
        <button className="w-full bg-coral rounded-xl py-2.5 text-white text-sm font-semibold">
          REVIEW SAVINGS
        </button>
      </div>

      {/* Urgent Attention */}
      <div className="bg-surface rounded-2xl border border-coral/20 p-4 mb-6">
        <p className="text-xs text-coral font-bold uppercase tracking-wider">
          ⚠️ Action Needed
        </p>
        <p className="text-sm text-cream mt-1">
          Your pension nomination form is incomplete.
        </p>
        <button className="text-coral text-sm font-semibold mt-2 block">
          Complete Now →
        </button>
      </div>
    </motion.div>
  );
}
