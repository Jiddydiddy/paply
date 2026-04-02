"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, X } from "lucide-react";

const kudos = [
  {
    id: 1,
    from: "Elena Rodriguez",
    avatar: "ER",
    msg: "Marcus absolutely crushed the Q2 presentation. Clear, confident, and well-prepared.",
    time: "2h ago",
    points: 50,
  },
  {
    id: 2,
    from: "James Chen",
    avatar: "JC",
    msg: "Sarah went above and beyond helping the new joiners settle in this week.",
    time: "Yesterday",
    points: 25,
  },
  {
    id: 3,
    from: "Priya Patel",
    avatar: "PP",
    msg: "Tom's code review feedback is always thorough and constructive.",
    time: "2d ago",
    points: 30,
  },
];

const topContributors = [
  { name: "Elena R.", avatar: "ER", points: 340 },
  { name: "Marcus T.", avatar: "MT", points: 290 },
];

export default function RecognitionPage() {
  const [showModal, setShowModal] = useState(false);
  const [shoutoutTo, setShoutoutTo] = useState("");
  const [shoutoutMsg, setShoutoutMsg] = useState("");

  return (
    <div className="px-4 pt-6">
      {/* Header */}
      <div className="mb-2">
        <h1 className="font-display text-3xl font-bold text-cream leading-tight">
          Celebrate
          <br />
          Impact.
        </h1>
      </div>
      <p className="text-sm text-cream-muted mb-6">
        Recognise great work and build a culture of appreciation.
      </p>

      {/* Send a Shoutout button */}
      <button
        onClick={() => setShowModal(true)}
        className="w-full bg-coral rounded-xl py-3 text-white font-semibold flex items-center justify-center gap-2"
      >
        <Zap size={18} />
        SEND A SHOUTOUT
      </button>

      {/* Top Contributors */}
      <div className="mt-6">
        <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3">
          Top Contributors
        </p>
        <div className="grid grid-cols-2 gap-3">
          {topContributors.map((contributor) => (
            <div
              key={contributor.name}
              className="bg-surface rounded-2xl border border-white/5 p-4 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-coral-dim border border-coral/30 flex items-center justify-center mx-auto mb-2">
                <span className="text-coral font-bold text-sm">{contributor.avatar}</span>
              </div>
              <p className="text-sm font-semibold text-cream">{contributor.name}</p>
              <p className="text-xs text-cream-muted mt-0.5">
                {contributor.points} pts this week
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Kudos */}
      <div className="mt-6 mb-6">
        <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3">
          Recent Kudos
        </p>
        {kudos.map((kudo) => (
          <div
            key={kudo.id}
            className="bg-surface rounded-2xl border border-white/5 p-4 mb-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-coral-dim flex items-center justify-center flex-shrink-0">
                <span className="text-coral font-bold text-xs">{kudo.avatar}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-cream">{kudo.from}</p>
              </div>
              <p className="text-xs text-cream-muted">{kudo.time}</p>
            </div>
            <p className="text-sm text-cream-muted mt-2 leading-relaxed">{kudo.msg}</p>
            <p className="text-xs text-green font-semibold mt-2">+{kudo.points} pts</p>
          </div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40 bg-black/70"
              onClick={() => setShowModal(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto bg-surface rounded-t-3xl p-6 z-50"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-xl text-cream">
                  Send a Shoutout
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5"
                >
                  <X size={16} className="text-cream-muted" />
                </button>
              </div>

              <input
                type="text"
                value={shoutoutTo}
                onChange={(e) => setShoutoutTo(e.target.value)}
                placeholder="Who are you recognising?"
                className="bg-background border border-white/10 rounded-xl px-4 py-3 text-cream w-full mb-3 text-sm placeholder:text-cream-muted outline-none focus:border-coral/40 transition-colors"
              />

              <textarea
                value={shoutoutMsg}
                onChange={(e) => setShoutoutMsg(e.target.value)}
                placeholder="What did they do that was awesome?"
                rows={4}
                className="bg-background border border-white/10 rounded-xl px-4 py-3 text-cream w-full mb-4 text-sm placeholder:text-cream-muted outline-none focus:border-coral/40 transition-colors resize-none"
              />

              <div className="space-y-2">
                <button className="w-full bg-coral rounded-xl py-3 text-white font-semibold text-sm">
                  Send Shoutout
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full py-3 text-cream-muted font-semibold text-sm"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
