"use client";

import { motion } from "framer-motion";
import { Megaphone, ChevronRight, Pin, Calendar, TrendingUp, Heart } from "lucide-react";

const updates = [
  {
    id: 1,
    pinned: true,
    category: "Company News",
    categoryIcon: TrendingUp,
    categoryColor: "text-coral",
    categoryBg: "bg-coral-dim",
    title: "Q1 2026 Results: Strongest Quarter Yet",
    body: "We're thrilled to share that Q1 2026 was our strongest quarter on record. Revenue grew 34% year-on-year, and we welcomed 12 new enterprise clients. None of this is possible without the incredible work every one of you puts in daily. Thank you. 🚀",
    author: "Jack Dewhurst, CEO",
    date: "1 Apr 2026",
    readTime: "2 min read",
  },
  {
    id: 2,
    pinned: false,
    category: "People & Culture",
    categoryIcon: Heart,
    categoryColor: "text-green",
    categoryBg: "bg-green-dim",
    title: "Flexible Fridays — Starting May 2026",
    body: "From 1st May, all team members can work from anywhere on Fridays. No need to book or justify it — just block it in your calendar. We trust you to do great work wherever you are. Full details in the linked policy doc.",
    author: "HR Team",
    date: "28 Mar 2026",
    readTime: "1 min read",
  },
  {
    id: 3,
    pinned: false,
    category: "Events",
    categoryIcon: Calendar,
    categoryColor: "text-coral",
    categoryBg: "bg-coral-dim",
    title: "Summer Team Day — Save the Date: 14 June",
    body: "This year's team day will be at Beavertown Brewery in London. Expect lawn games, great food, and a few surprises. Partners are welcome. RSVP link coming soon — spaces are limited so reply early.",
    author: "Ops Team",
    date: "25 Mar 2026",
    readTime: "1 min read",
  },
  {
    id: 4,
    pinned: false,
    category: "Benefits",
    categoryIcon: Heart,
    categoryColor: "text-green",
    categoryBg: "bg-green-dim",
    title: "Enhanced Private Healthcare from April",
    body: "We've upgraded our Bupa plan to include dental and optical cover for all employees and their dependants. Coverage starts automatically on 1st April — no action needed. Full benefit details are in your benefits portal.",
    author: "HR Team",
    date: "20 Mar 2026",
    readTime: "2 min read",
  },
];

export default function CompanyPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-cream">
            Company
          </h1>
          <p className="text-sm text-cream-muted mt-0.5">
            Updates from your leadership team
          </p>
        </div>
        <div className="w-10 h-10 bg-coral-dim rounded-xl flex items-center justify-center">
          <Megaphone size={18} className="text-coral" />
        </div>
      </div>

      {/* Pinned update */}
      {updates.filter((u) => u.pinned).map((update) => {
        const CatIcon = update.categoryIcon;
        return (
          <div
            key={update.id}
            className="relative bg-[#13171D] rounded-2xl border border-coral/20 p-6 mb-4 overflow-hidden"
          >
            {/* Pinned stripe */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-coral rounded-full" />
            <div className="pl-3">
              <div className="flex items-center gap-2 mb-3">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 ${update.categoryBg} rounded-full`}>
                  <CatIcon size={11} className={update.categoryColor} />
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${update.categoryColor}`}>
                    {update.category}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-coral uppercase tracking-wider px-2 py-1 bg-coral-dim rounded-full">
                  📌 Pinned
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-cream mb-2">
                {update.title}
              </h2>
              <p className="text-sm text-cream-muted leading-relaxed mb-4">
                {update.body}
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-cream">{update.author}</p>
                  <p className="text-[10px] text-cream-muted">{update.date} · {update.readTime}</p>
                </div>
                <button className="flex items-center gap-1 text-xs text-coral font-semibold">
                  Read more <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* All updates */}
      <div className="space-y-3">
        {updates.filter((u) => !u.pinned).map((update, i) => {
          const CatIcon = update.categoryIcon;
          return (
            <motion.div
              key={update.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              className="bg-surface rounded-2xl border border-white/5 p-5 hover:border-white/10 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 ${update.categoryBg} rounded-full`}>
                  <CatIcon size={11} className={update.categoryColor} />
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${update.categoryColor}`}>
                    {update.category}
                  </span>
                </div>
                <span className="text-[10px] text-cream-muted">{update.date}</span>
              </div>
              <h3 className="font-display text-base font-bold text-cream mb-1.5">
                {update.title}
              </h3>
              <p className="text-sm text-cream-muted leading-relaxed line-clamp-3 mb-3">
                {update.body}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-cream-muted">{update.author} · {update.readTime}</p>
                <button className="flex items-center gap-1 text-xs text-coral font-semibold">
                  Read more <ChevronRight size={13} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
