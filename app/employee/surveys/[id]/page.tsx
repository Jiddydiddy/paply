"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Shield, CheckCircle } from "lucide-react";

const workloadEmojis = ["😩", "😟", "😐", "🙂", "😊"];
const workloadLabels = ["Exhausted", "Stressed", "Average", "Manageable", "Balanced"];

const supportOptions = [
  "Technical Training",
  "Mental Health Support",
  "Better Equipment",
  "Clearer Goals",
];

export default function SurveyPage() {
  const params = useParams();
  const [step, setStep] = useState(0);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [openText, setOpenText] = useState("");

  function toggleOption(option: string) {
    setSelectedOptions((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]
    );
  }

  return (
    <div className="px-4 pt-6 min-h-screen">
      {/* Back arrow */}
      {step > 0 && step < 4 && (
        <button
          onClick={() => setStep((s) => s - 1)}
          className="flex items-center gap-2 text-cream-muted mb-6"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span className="text-sm">Back</span>
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          {/* Step 0 — Intro */}
          {step === 0 && (
            <div>
              <p className="text-xs font-bold text-coral uppercase tracking-widest">
                Weekly Check-In
              </p>
              <h1 className="font-display text-3xl font-bold text-cream mt-2">
                How was your week, Sarah?
              </h1>
              <div className="flex items-center gap-1.5 mt-3">
                <Shield size={12} className="text-cream-muted" strokeWidth={1.75} />
                <p className="text-xs text-cream-muted">Anonymous · ~3 minutes</p>
              </div>

              <button
                onClick={() => setStep(1)}
                className="w-full bg-coral rounded-xl py-4 text-white font-semibold text-base mt-8"
              >
                START SURVEY
              </button>

              <div className="flex items-center justify-around mt-10 border-t border-white/5 pt-4">
                {["OVERVIEW", "CURRENT QUESTION", "REVIEW"].map((tab) => (
                  <span
                    key={tab}
                    className="text-[10px] text-cream-muted font-semibold uppercase tracking-wider"
                  >
                    {tab}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Step 1 — Rating question */}
          {step === 1 && (
            <div>
              <p className="text-xs text-cream-muted uppercase tracking-widest">
                Question 1 of 5
              </p>
              <div className="w-full h-1.5 bg-white/5 rounded-full mt-2 mb-4 overflow-hidden">
                <div className="h-full bg-coral rounded-full" style={{ width: "20%" }} />
              </div>

              <h2 className="font-display text-2xl font-bold text-cream mt-4">
                How would you rate your workload this week?
              </h2>

              <div className="grid grid-cols-5 gap-2 mt-6">
                {workloadEmojis.map((emoji, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedRating(i)}
                    className={`flex flex-col items-center justify-center min-h-[72px] py-3 rounded-xl border transition-colors active:scale-95 ${
                      selectedRating === i
                        ? "bg-coral-dim border-coral"
                        : "bg-surface border-white/5"
                    }`}
                  >
                    <span className="text-2xl mb-1">{emoji}</span>
                    <span className="text-[10px] text-cream-muted leading-tight text-center px-1">
                      {workloadLabels[i]}
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => selectedRating !== null && setStep(2)}
                disabled={selectedRating === null}
                className={`w-full mt-6 rounded-xl min-h-[52px] py-3 font-semibold text-base transition-opacity ${
                  selectedRating !== null
                    ? "bg-coral text-white"
                    : "bg-coral/40 text-white/40 cursor-not-allowed"
                }`}
              >
                NEXT →
              </button>
            </div>
          )}

          {/* Step 2 — Multiple choice */}
          {step === 2 && (
            <div>
              <p className="font-display font-bold text-6xl text-white/5 leading-none mb-2">
                02
              </p>
              <p className="text-xs text-coral tracking-widest uppercase mb-2">
                Progress 40%
              </p>
              <div className="w-full h-1.5 bg-white/5 rounded-full mb-4 overflow-hidden">
                <div className="h-full bg-coral rounded-full" style={{ width: "40%" }} />
              </div>

              <h2 className="font-display text-xl font-bold text-cream mt-4">
                Which areas could we support you with more?
              </h2>

              <div className="space-y-2 mt-4">
                {supportOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => toggleOption(option)}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl border cursor-pointer text-left transition-colors ${
                      selectedOptions.includes(option)
                        ? "bg-coral-dim border-coral/50"
                        : "bg-surface border-white/5"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                        selectedOptions.includes(option)
                          ? "border-coral bg-coral"
                          : "border-white/20 bg-transparent"
                      }`}
                    >
                      {selectedOptions.includes(option) && (
                        <span className="text-white text-[10px] font-bold">✓</span>
                      )}
                    </div>
                    <span className="text-sm text-cream">{option}</span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(3)}
                className="w-full bg-coral rounded-xl py-3 text-white font-semibold text-base mt-6"
              >
                NEXT QUESTION →
              </button>
            </div>
          )}

          {/* Step 3 — Open text */}
          {step === 3 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-cream-muted">Step 03 — Final Thoughts</p>
                <p className="text-xs text-coral font-semibold">80%</p>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full mb-4 overflow-hidden">
                <div className="h-full bg-coral rounded-full" style={{ width: "80%" }} />
              </div>

              <h2 className="font-display text-xl font-bold text-cream mt-4">
                Any other feedback or suggestions for the team?
              </h2>

              <textarea
                value={openText}
                onChange={(e) => setOpenText(e.target.value)}
                placeholder="Share your thoughts..."
                className="w-full bg-surface border border-white/10 rounded-xl p-4 text-cream text-sm min-h-[120px] resize-none mt-4 placeholder:text-cream-muted outline-none focus:border-coral/40 transition-colors"
              />

              <div className="mt-4 bg-surface rounded-xl border border-white/5 p-4">
                <p className="text-xs text-cream-muted">
                  💡 92% of feedback leads to direct structural improvements within 60 days.
                </p>
              </div>

              <div className="mt-2 bg-surface rounded-xl border border-white/5 p-4">
                <p className="text-xs text-cream-muted">
                  🔒 End-to-end encrypted submissions
                </p>
              </div>

              <button
                onClick={() => setStep(4)}
                className="w-full bg-coral rounded-xl py-3 text-white font-semibold text-base mt-6"
              >
                FINISH SURVEY
              </button>
            </div>
          )}

          {/* Step 4 — Completion */}
          {step === 4 && (
            <div className="flex flex-col items-center">
              <div className="bg-surface rounded-3xl border border-green/20 p-8 text-center w-full">
                <div className="w-16 h-16 bg-green-dim rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green" strokeWidth={2} />
                </div>

                <p className="text-xs font-bold text-coral uppercase tracking-widest">
                  Thank you, Sarah!
                </p>
                <h2 className="font-display text-2xl font-bold text-cream mt-2">
                  Your feedback has been shared.
                </h2>

                <div className="bg-green-dim border border-green/20 rounded-xl p-3 mt-4">
                  <p className="text-sm font-semibold text-green">
                    🎉 You earned 50 points!
                  </p>
                </div>

                <p className="font-display text-lg font-bold text-cream mt-2">
                  NEW BALANCE: 2,390 pts
                </p>
              </div>

              <Link
                href="/employee"
                className="w-full bg-coral rounded-xl py-3 text-white font-semibold text-center mt-6 block"
              >
                Back to Home
              </Link>

              <Link
                href="/employee/rewards"
                className="text-coral text-sm font-semibold text-center block mt-3"
              >
                VIEW MY REWARDS →
              </Link>

              <div className="mt-4 text-center space-y-1">
                <p className="text-xs text-cream-muted">Survey ID: WC-2025-04</p>
                <p className="text-xs text-cream-muted">Time: ~2 min 34 sec</p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
