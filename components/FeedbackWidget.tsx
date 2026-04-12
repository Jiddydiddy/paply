"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquarePlus, X, Send } from "lucide-react";

const CATEGORIES = [
  { value: "feature", label: "Feature request", emoji: "💡" },
  { value: "bug", label: "Bug report", emoji: "🐛" },
  { value: "ui", label: "Design / UX", emoji: "🎨" },
  { value: "feedback", label: "General", emoji: "💬" },
] as const;

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>("feedback");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!message.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          message: message.trim(),
          page_url: typeof window !== "undefined" ? window.location.pathname : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit.");
        return;
      }
      setSubmitted(true);
      setTimeout(() => {
        setOpen(false);
        setSubmitted(false);
        setMessage("");
        setCategory("feedback");
      }, 2000);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Floating trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 md:bottom-8 md:right-8 w-12 h-12 bg-coral text-white rounded-full shadow-lg shadow-coral/25 flex items-center justify-center hover:opacity-90 active:scale-95 transition-all"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        aria-label="Send feedback"
      >
        <MessageSquarePlus size={20} strokeWidth={2} />
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="fb-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              key="fb-panel"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="fixed bottom-20 right-4 md:bottom-24 md:right-8 z-50 w-[calc(100%-2rem)] max-w-[380px] bg-surface border border-surface-border rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
                <div>
                  <p className="text-sm font-semibold text-cream">Send feedback</p>
                  <p className="text-[11px] text-cream-muted mt-0.5">Help us build Paply better</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-cream-muted hover:text-cream hover:bg-surface-hover transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {submitted ? (
                <div className="p-8 text-center">
                  <div className="text-4xl mb-3">🙏</div>
                  <p className="text-sm font-semibold text-cream">Thank you!</p>
                  <p className="text-xs text-cream-muted mt-1">Your feedback is really valuable — we read every submission.</p>
                </div>
              ) : (
                <div className="p-5 space-y-4">
                  {/* Category pills */}
                  <div>
                    <p className="text-[10px] text-cream-muted uppercase tracking-widest mb-2">What type of feedback?</p>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((c) => (
                        <button
                          key={c.value}
                          onClick={() => setCategory(c.value)}
                          className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                            category === c.value
                              ? "bg-coral-dim text-coral border border-coral/30"
                              : "bg-surface-hover text-cream-muted border border-surface-border hover:text-cream"
                          }`}
                        >
                          {c.emoji} {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      placeholder={
                        category === "bug"
                          ? "Describe the bug — what happened and what you expected…"
                          : category === "feature"
                          ? "What would you like us to build? Why would it help you?"
                          : category === "ui"
                          ? "What feels off? Which page or screen?"
                          : "Anything on your mind — we read every message…"
                      }
                      className="w-full bg-background border border-surface-border rounded-xl px-4 py-3 text-sm text-cream resize-none outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !message.trim()}
                    className="w-full bg-coral text-white font-semibold rounded-xl py-3 text-sm hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      "Sending…"
                    ) : (
                      <>
                        <Send size={14} />
                        Send feedback
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-cream-muted/60 text-center">
                    Logged in? We&apos;ll attach your name automatically so we can follow up.
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
