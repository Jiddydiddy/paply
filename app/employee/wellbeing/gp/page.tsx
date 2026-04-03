"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Stethoscope, Phone, AlertTriangle } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Reason = "sick-note" | "prescription" | "health-advice" | "mental-health" | "other";
type Urgency = "today" | "this-week" | "no-rush";
type ConsultType = "video" | "phone" | "message";

interface TriageForm {
  reason: Reason | null;
  urgency: Urgency | null;
  consultType: ConsultType | null;
  timeSlot: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const REASONS: { value: Reason; label: string; emoji: string }[] = [
  { value: "sick-note", label: "Sick note", emoji: "📄" },
  { value: "prescription", label: "Prescription query", emoji: "💊" },
  { value: "health-advice", label: "Health advice", emoji: "🩺" },
  { value: "mental-health", label: "Mental health support", emoji: "🧠" },
  { value: "other", label: "Something else", emoji: "💬" },
];

const URGENCY: { value: Urgency; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "this-week", label: "This week" },
  { value: "no-rush", label: "No rush" },
];

const CONSULT_TYPES: { value: ConsultType; label: string; emoji: string }[] = [
  { value: "video", label: "Video call", emoji: "🎥" },
  { value: "phone", label: "Phone call", emoji: "📞" },
  { value: "message", label: "Message", emoji: "💬" },
];

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "13:00",
  "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00",
];

const REASON_LABELS: Record<Reason, string> = {
  "sick-note": "Sick note",
  "prescription": "Prescription query",
  "health-advice": "Health advice",
  "mental-health": "Mental health support",
  "other": "Other",
};

const CONSULT_LABELS: Record<ConsultType, string> = {
  "video": "Video call",
  "phone": "Phone call",
  "message": "Message",
};

// ─── Step components ──────────────────────────────────────────────────────────

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full flex-1 transition-colors ${
            i < current ? "bg-green" : i === current ? "bg-green/60" : "bg-surface-hover"
          }`}
        />
      ))}
    </div>
  );
}

function OptionButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3 border rounded-xl p-4 transition-colors ${
        selected
          ? "border-green bg-green/10 text-cream"
          : "border-surface-border hover:border-green/40 text-cream-muted"
      }`}
    >
      {children}
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function VirtualGPPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<TriageForm>({
    reason: null,
    urgency: null,
    consultType: null,
    timeSlot: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const totalSteps = 5;

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await fetch("/api/employee/gp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: form.reason ? REASON_LABELS[form.reason] : "Unknown",
          urgency: form.urgency ?? "Unknown",
          consultType: form.consultType ? CONSULT_LABELS[form.consultType] : "Unknown",
          timeSlot: form.timeSlot,
        }),
      });
    } catch {
      // Continue to confirmation even if email fails
    }
    setStep(4);
    setSubmitting(false);
  }

  return (
    <div className="max-w-lg mx-auto pt-4 px-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-green-dim border border-green/20 rounded-xl flex items-center justify-center">
          <Stethoscope size={20} className="text-green" strokeWidth={1.75} />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-cream">Virtual GP</h1>
          <p className="text-xs text-cream-muted">No waiting room. No appointment needed.</p>
        </div>
      </div>

      {/* Emergency banner */}
      <div className="flex items-start gap-3 bg-red-950/20 border border-red-500/20 rounded-xl p-3 mb-6">
        <AlertTriangle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-red-300 leading-relaxed">
          <strong>For emergencies, call 999.</strong> For urgent care, call{" "}
          <a href="tel:111" className="underline">111</a>.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <StepIndicator current={0} total={totalSteps} />
            <p className="text-base font-semibold text-cream mb-1">What do you need help with?</p>
            <p className="text-sm text-cream-muted mb-4">
              Available for non-emergency questions, sick notes, prescriptions, and health advice.
            </p>
            <div className="space-y-2">
              {REASONS.map((r) => (
                <OptionButton
                  key={r.value}
                  selected={form.reason === r.value}
                  onClick={() => {
                    setForm((f) => ({ ...f, reason: r.value }));
                    setTimeout(() => setStep(1), 200);
                  }}
                >
                  <span className="text-xl flex-shrink-0">{r.emoji}</span>
                  <span className="text-sm font-medium">{r.label}</span>
                </OptionButton>
              ))}
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <StepIndicator current={1} total={totalSteps} />
            <p className="text-base font-semibold text-cream mb-1">How urgent is this?</p>
            <p className="text-sm text-cream-muted mb-4">We&apos;ll prioritise your consultation accordingly.</p>
            <div className="space-y-2">
              {URGENCY.map((u) => (
                <OptionButton
                  key={u.value}
                  selected={form.urgency === u.value}
                  onClick={() => {
                    setForm((f) => ({ ...f, urgency: u.value }));
                    setTimeout(() => setStep(2), 200);
                  }}
                >
                  <span className="text-sm font-medium">{u.label}</span>
                </OptionButton>
              ))}
            </div>
            <button onClick={() => setStep(0)} className="mt-4 text-xs text-cream-muted hover:text-cream transition-colors">
              ← Back
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <StepIndicator current={2} total={totalSteps} />
            <p className="text-base font-semibold text-cream mb-1">Preferred consultation type</p>
            <p className="text-sm text-cream-muted mb-4">How would you like to speak to the GP?</p>
            <div className="space-y-2">
              {CONSULT_TYPES.map((c) => (
                <OptionButton
                  key={c.value}
                  selected={form.consultType === c.value}
                  onClick={() => {
                    setForm((f) => ({ ...f, consultType: c.value }));
                    setTimeout(() => setStep(3), 200);
                  }}
                >
                  <span className="text-xl flex-shrink-0">{c.emoji}</span>
                  <span className="text-sm font-medium">{c.label}</span>
                </OptionButton>
              ))}
            </div>
            <button onClick={() => setStep(1)} className="mt-4 text-xs text-cream-muted hover:text-cream transition-colors">
              ← Back
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <StepIndicator current={3} total={totalSteps} />
            <p className="text-base font-semibold text-cream mb-1">Your availability</p>
            <p className="text-sm text-cream-muted mb-4">Pick a time slot that works for you.</p>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setForm((f) => ({ ...f, timeSlot: slot }))}
                  className={`py-2.5 rounded-xl text-sm font-medium transition-colors border ${
                    form.timeSlot === slot
                      ? "border-green bg-green/10 text-cream"
                      : "border-surface-border text-cream-muted hover:border-green/40"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2.5 border border-surface-border text-cream-muted rounded-xl text-sm hover:bg-surface-hover transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!form.timeSlot || submitting}
                className="flex-1 bg-green text-background font-semibold rounded-xl py-2.5 text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
              >
                {submitting ? "Submitting…" : "Book consultation"}
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center py-8 space-y-4"
          >
            <div className="w-16 h-16 bg-green-dim border border-green/20 rounded-full flex items-center justify-center mx-auto">
              <svg viewBox="0 0 20 20" fill="#00E27A" className="w-8 h-8">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-lg font-bold text-cream">Consultation being arranged</p>
              <p className="text-sm text-cream-muted mt-1 leading-relaxed">
                Your GP consultation is being arranged. You&apos;ll receive a confirmation within 2 hours.
              </p>
            </div>
            <div className="bg-surface border border-surface-border rounded-xl p-4 text-left space-y-2 mt-2">
              {form.reason && (
                <div className="flex justify-between text-sm">
                  <span className="text-cream-muted">Reason</span>
                  <span className="text-cream font-medium">{REASON_LABELS[form.reason]}</span>
                </div>
              )}
              {form.consultType && (
                <div className="flex justify-between text-sm">
                  <span className="text-cream-muted">Type</span>
                  <span className="text-cream font-medium">{CONSULT_LABELS[form.consultType]}</span>
                </div>
              )}
              {form.timeSlot && (
                <div className="flex justify-between text-sm">
                  <span className="text-cream-muted">Time slot</span>
                  <span className="text-cream font-medium">{form.timeSlot}</span>
                </div>
              )}
            </div>
            <div className="bg-red-950/20 border border-red-500/20 rounded-xl p-3 text-left">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-red-400 flex-shrink-0" />
                <p className="text-xs text-red-300">
                  For emergencies, always call <strong>999</strong>. For urgent care, call <strong>111</strong>.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
