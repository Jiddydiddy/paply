"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const activeSurveys = [
  {
    id: "weekly-checkin",
    title: "Weekly Check-In",
    desc: "Quick 5-question pulse on your week",
    emoji: "📋",
    started: false,
    questions: 5,
    minutes: 3,
  },
  {
    id: "office-culture",
    title: "Office Culture Survey",
    desc: "Help shape how we work together",
    emoji: "🏢",
    started: true,
    progress: 40,
    questions: 10,
    minutes: 7,
  },
];

const completedSurveys = [
  {
    id: "mental-health",
    title: "Mental Health Benefits Feedback",
    date: "Mar 28, 2025",
    emoji: "💚",
  },
  {
    id: "q3-townhall",
    title: "Q3 Town Hall Questions",
    date: "Mar 15, 2025",
    emoji: "🎤",
  },
];

export default function SurveysPage() {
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
          Your opinion
          <br />
          shapes the future.
        </h1>
      </div>
      <p className="text-sm text-cream-muted mb-6">
        Your voice drives real change across the company.
      </p>

      {/* Active surveys */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3">
        Active Pulse Surveys
      </p>

      <div className="space-y-3">
        {activeSurveys.map((survey) => (
          <div
            key={survey.id}
            className="bg-surface rounded-2xl border border-white/5 p-5"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 bg-background rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                {survey.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-cream">{survey.title}</p>
                <p className="text-sm text-cream-muted mt-1">{survey.desc}</p>
              </div>
            </div>

            <p className="text-xs text-cream-muted mb-3">
              {survey.questions} questions · ~{survey.minutes} min
            </p>

            {survey.started && typeof survey.progress === "number" ? (
              <>
                <div className="w-full h-1.5 bg-white/5 rounded-full mb-3 overflow-hidden">
                  <div
                    className="h-full bg-coral rounded-full"
                    style={{ width: `${survey.progress}%` }}
                  />
                </div>
                <Link
                  href={`/employee/surveys/${survey.id}`}
                  className="block w-full text-center py-2.5 bg-coral-dim text-coral border border-coral/30 rounded-xl text-sm font-semibold"
                >
                  Continue Survey
                </Link>
              </>
            ) : (
              <Link
                href={`/employee/surveys/${survey.id}`}
                className="block w-full text-center py-2.5 bg-coral rounded-xl text-white text-sm font-semibold"
              >
                Start Survey →
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Completed */}
      <p className="text-xs font-bold text-cream-muted uppercase tracking-widest mb-3 mt-6">
        Completed
      </p>

      <div className="space-y-3 opacity-60">
        {completedSurveys.map((survey) => (
          <div key={survey.id} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-dim border border-green/20 rounded-full flex items-center justify-center text-green flex-shrink-0">
              ✓
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-cream">{survey.title}</p>
              <p className="text-xs text-cream-muted">{survey.date}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Motivational card */}
      <div className="mt-6 mb-6 bg-green-dim border border-green/20 rounded-2xl p-5">
        <p className="font-display font-semibold text-cream">
          🌱 You&apos;re making a difference
        </p>
        <p className="text-sm text-cream-muted mt-1">
          Your feedback has helped improve 3 company policies this quarter.
        </p>
      </div>
    </motion.div>
  );
}
