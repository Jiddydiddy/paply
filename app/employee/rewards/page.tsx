"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowRight, Lightbulb } from "lucide-react";

const balance = 2340;
const ultimateBalance = 5000;
const redeemed = 890;

const rewards = [
  { id: 1, name: "AirPods Pro", category: "Tech", points: 1200, emoji: "🎧" },
  { id: 2, name: "Smart Health Watch", category: "Tech", points: 950, emoji: "⌚" },
  { id: 3, name: "Full Day Spa Retreat", category: "Wellness", points: 800, emoji: "🧖" },
  { id: 4, name: "£50 Amazon Voucher", category: "Shopping", points: 500, emoji: "🛍️" },
  { id: 5, name: "Premium Fitness Bundle", category: "Wellness", points: 650, emoji: "🏋️" },
];

const filterTabs = ["Featured", "Tech", "Wellness", "Experiences"];

export default function RewardsPage() {
  const [activeFilter, setActiveFilter] = useState("Featured");

  const filteredRewards =
    activeFilter === "Featured"
      ? rewards
      : rewards.filter((r) => r.category === activeFilter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-bold text-cream">
          Rewards Marketplace
        </h1>
        <button>
          <Search size={20} strokeWidth={1.75} className="text-cream-muted" />
        </button>
      </div>

      {/* Balance card */}
      <div className="bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-5">
        <p className="text-xs text-cream-muted uppercase tracking-widest mb-2">
          Your Balance
        </p>
        <div className="flex items-baseline gap-2 mb-4">
          <span className="font-display text-5xl font-bold text-cream">
            {balance.toLocaleString()}
          </span>
          <span className="text-xl text-cream-muted font-medium">pts</span>
        </div>

        <div className="border-t border-white/5 pt-4 flex items-center gap-6">
          <div>
            <p className="text-xs text-cream-muted">Ultimate Balance</p>
            <p className="text-xs text-cream-muted font-semibold mt-0.5">
              {ultimateBalance.toLocaleString()} pts
            </p>
          </div>
          <div>
            <p className="text-xs text-cream-muted">Redeemed</p>
            <p className="text-xs text-cream-muted font-semibold mt-0.5">
              {redeemed.toLocaleString()} pts
            </p>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activeFilter === tab
                ? "bg-coral text-white"
                : "bg-surface border border-white/5 text-cream-muted"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Reward cards */}
      <div className="space-y-3">
        {filteredRewards.map((reward) => (
          <div
            key={reward.id}
            className="bg-surface rounded-2xl border border-white/5 p-4 flex items-center gap-4"
          >
            <div className="w-14 h-14 bg-background rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
              {reward.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-0.5">
                {reward.category}
              </p>
              <p className="text-sm font-semibold text-cream">{reward.name}</p>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <p className="font-display font-bold text-green text-sm">
                {reward.points.toLocaleString()} pts
              </p>
              <button className="px-3 py-1.5 bg-coral rounded-xl text-xs font-semibold text-white">
                Redeem
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Suggest a Reward card */}
      <div className="mt-4 mb-6 bg-coral-dim border border-coral/20 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-coral/20 rounded-full flex items-center justify-center flex-shrink-0">
          <Lightbulb size={18} className="text-coral" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-cream">Suggest a Reward</p>
          <p className="text-xs text-cream-muted mt-0.5">
            Don&apos;t see what you want? Let us know.
          </p>
        </div>
        <ArrowRight size={18} className="text-coral flex-shrink-0" strokeWidth={1.75} />
      </div>
    </motion.div>
  );
}
