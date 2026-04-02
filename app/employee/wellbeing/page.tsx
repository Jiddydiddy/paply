"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Trash2, Wind, BookOpen, Phone, Shield, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ──────────────────────────────────────────────────────────────────

interface Message {
  role: "user" | "assistant";
  content: string;
}

type Mood = "great" | "good" | "okay" | "notgreat" | "struggling";

const MOODS: { key: Mood; emoji: string; label: string }[] = [
  { key: "great", emoji: "😊", label: "Great" },
  { key: "good", emoji: "🙂", label: "Good" },
  { key: "okay", emoji: "😐", label: "Okay" },
  { key: "notgreat", emoji: "😔", label: "Not great" },
  { key: "struggling", emoji: "😞", label: "Struggling" },
];

const OLIVE_OPENERS: Record<Mood, string> = {
  great: "That's wonderful to hear 😊 It's always good to check in even when things are going well. What's been making your week feel positive?",
  good: "Good to hear things are feeling okay 🙂 Sometimes 'good' is exactly what we need. Is there anything on your mind you'd like to talk through?",
  okay: "Thanks for sharing that. 'Okay' can mean a lot of things — sometimes it's steady, sometimes it's just getting through the day. What's been on your mind lately?",
  notgreat: "I'm glad you're here. It takes courage to say when things aren't great. Can you tell me a bit more about what's been going on for you? I'm listening.",
  struggling: "I hear you, and I'm really glad you checked in today 🌿 When you say you're struggling, I want to understand what that feels like for you. What's been the hardest part?",
};

const RESOURCES = [
  {
    title: "EAP — Counselling",
    desc: "Free, confidential counsellors",
    icon: "🧠",
    color: "text-coral",
    bg: "bg-coral-dim",
  },
  {
    title: "Money Coach",
    desc: "Financial wellbeing support",
    icon: "💷",
    color: "text-green",
    bg: "bg-green-dim",
  },
  {
    title: "Mental Health First Aider",
    desc: "A trained colleague to talk to",
    icon: "💚",
    color: "text-green",
    bg: "bg-green-dim",
  },
  {
    title: "Samaritans",
    desc: "116 123 — free, 24/7",
    icon: "📞",
    color: "text-cream",
    bg: "bg-surface-hover",
  },
];

// ── Breathing modal ────────────────────────────────────────────────────────

function BreathingModal({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [count, setCount] = useState(4);

  useEffect(() => {
    const durations: Record<string, number> = { inhale: 4, hold: 7, exhale: 8 };
    const next: Record<string, "inhale" | "hold" | "exhale"> = {
      inhale: "hold",
      hold: "exhale",
      exhale: "inhale",
    };
    const timer = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          setPhase((p) => next[p]);
          return durations[next[phase]];
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const label = { inhale: "Breathe in...", hold: "Hold...", exhale: "Breathe out..." }[phase];
  const scale = phase === "inhale" ? 1.3 : phase === "hold" ? 1.3 : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#0D1117] rounded-3xl border border-white/10 p-10 max-w-sm w-full mx-4 text-center relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-cream-muted hover:text-cream">
          <X size={18} />
        </button>
        <p className="font-display text-xl font-bold text-cream mb-2">4-7-8 Breathing</p>
        <p className="text-sm text-cream-muted mb-8">A simple technique to calm your nervous system</p>
        <div className="flex items-center justify-center mb-8">
          <motion.div
            animate={{ scale }}
            transition={{ duration: { inhale: 4, hold: 0.1, exhale: 8 }[phase], ease: "easeInOut" }}
            className="w-28 h-28 rounded-full bg-green-dim border-2 border-green/30 flex items-center justify-center"
          >
            <span className="text-5xl">🌿</span>
          </motion.div>
        </div>
        <p className="font-display text-2xl font-bold text-cream">{label}</p>
        <p className="text-5xl font-bold text-green mt-2">{count}</p>
      </motion.div>
    </div>
  );
}

// ── Journal modal ──────────────────────────────────────────────────────────

function JournalModal({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("olive_journal") ?? "";
    }
    return "";
  });

  const save = () => {
    localStorage.setItem("olive_journal", text);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#0D1117] rounded-3xl border border-white/10 p-6 max-w-lg w-full mx-4 relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-cream-muted hover:text-cream">
          <X size={18} />
        </button>
        <p className="font-display text-xl font-bold text-cream mb-1">Private Journal</p>
        <p className="text-xs text-cream-muted mb-4">
          🔒 Saved locally on this device only. Never synced or shared.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write freely — this space is just for you..."
          className="w-full bg-surface border border-white/10 rounded-xl p-4 text-cream text-sm resize-none outline-none focus:border-green/30 min-h-[220px] leading-relaxed"
        />
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => { save(); onClose(); }}
            className="flex-1 bg-green text-background font-semibold py-2.5 rounded-xl text-sm"
          >
            Save & close
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 border border-white/10 rounded-xl text-cream-muted text-sm hover:text-cream"
          >
            Discard
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function WellbeingPage() {
  const [mood, setMood] = useState<Mood | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const selectMood = (m: Mood) => {
    setMood(m);
    setMessages([{ role: "assistant", content: OLIVE_OPENERS[m] }]);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setStreaming(true);

    // Placeholder for streaming response
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/employee/wellbeing/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: full };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "I'm having a little trouble connecting right now. Please try again in a moment 🌿",
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  };

  const clearChat = () => {
    setMood(null);
    setMessages([]);
    setInput("");
  };

  return (
    <>
      {showBreathing && <BreathingModal onClose={() => setShowBreathing(false)} />}
      {showJournal && <JournalModal onClose={() => setShowJournal(false)} />}

      <div className="flex gap-6 h-[calc(100vh-88px)] md:h-[calc(100vh-56px)]">
        {/* ── Chat column ─────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Header */}
          <div className="flex-shrink-0 mb-4">
            {/* Privacy banner */}
            <div className="flex items-center gap-2 bg-green-dim border border-green/15 rounded-xl px-4 py-2.5 mb-4">
              <Shield size={13} className="text-green flex-shrink-0" />
              <p className="text-xs text-cream-muted leading-relaxed">
                <span className="text-green font-semibold">Your conversations with Olive are private.</span>{" "}
                They are never shared with your employer.
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-dim border border-green/20 rounded-full flex items-center justify-center text-lg">
                  🌿
                </div>
                <div>
                  <h1 className="font-display text-xl font-bold text-cream">Olive</h1>
                  <p className="text-xs text-green">Your wellbeing companion</p>
                </div>
              </div>
              {mood && (
                <button
                  onClick={clearChat}
                  className="flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream transition-colors"
                >
                  <Trash2 size={13} />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Mood check-in */}
          <AnimatePresence mode="wait">
            {!mood ? (
              <motion.div
                key="mood"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col items-center justify-center"
              >
                <div className="w-full max-w-lg bg-surface rounded-3xl border border-white/5 p-8 text-center">
                  <div className="w-14 h-14 bg-green-dim border border-green/20 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                    🌿
                  </div>
                  <p className="font-display text-xl font-bold text-cream mb-1">
                    Hi, I&apos;m Olive
                  </p>
                  <p className="text-sm text-cream-muted mb-6 leading-relaxed max-w-sm mx-auto">
                    Whether you&apos;re having a tough week, feeling overwhelmed, or just need to talk —
                    I&apos;m here. Everything you share is completely private.
                  </p>
                  <p className="text-sm font-semibold text-cream mb-4">
                    How are you feeling today?
                  </p>
                  <div className="flex justify-center gap-3 flex-wrap">
                    {MOODS.map((m) => (
                      <button
                        key={m.key}
                        onClick={() => selectMood(m.key)}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-background border border-white/5 hover:border-green/30 hover:bg-green-dim transition-all group min-w-[72px]"
                      >
                        <span className="text-2xl group-hover:scale-110 transition-transform">
                          {m.emoji}
                        </span>
                        <span className="text-[11px] font-medium text-cream-muted group-hover:text-cream">
                          {m.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col min-h-0"
              >
                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "flex gap-2.5",
                        msg.role === "user" ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      {msg.role === "assistant" && (
                        <div className="w-7 h-7 bg-green-dim border border-green/20 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                          🌿
                        </div>
                      )}
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                          msg.role === "user"
                            ? "bg-coral text-white rounded-br-sm"
                            : "bg-surface border border-white/5 text-cream rounded-bl-sm"
                        )}
                      >
                        {msg.content || (
                          <span className="flex gap-1 items-center">
                            <span className="w-1.5 h-1.5 bg-green rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-1.5 h-1.5 bg-green rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-1.5 h-1.5 bg-green rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="flex-shrink-0 pt-3">
                  <div className="flex gap-2 bg-surface border border-white/10 rounded-2xl p-2 focus-within:border-green/30 transition-colors">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder="Share what's on your mind..."
                      rows={1}
                      className="flex-1 bg-transparent text-cream text-sm outline-none resize-none placeholder:text-cream-muted/60 leading-relaxed max-h-32"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!input.trim() || streaming}
                      className="w-8 h-8 bg-green rounded-xl flex items-center justify-center flex-shrink-0 self-end disabled:opacity-40 transition-opacity hover:opacity-80"
                    >
                      <Send size={14} className="text-background" />
                    </button>
                  </div>
                  <p className="text-[10px] text-cream-muted text-center mt-2">
                    🔒 Private · Never seen by your employer · Not a substitute for professional help
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Resources sidebar (desktop only) ─────────────── */}
        <div className="hidden lg:flex flex-col w-64 flex-shrink-0 space-y-3">
          <div>
            <p className="text-[10px] font-bold text-cream-muted uppercase tracking-widest mb-3">
              Support Resources
            </p>
            <div className="space-y-2">
              {RESOURCES.map((r) => (
                <div
                  key={r.title}
                  className="bg-surface rounded-xl border border-white/5 p-3 hover:border-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2.5">
                    <div className={`w-7 h-7 ${r.bg} rounded-lg flex items-center justify-center text-sm flex-shrink-0`}>
                      {r.icon}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold ${r.color}`}>{r.title}</p>
                      <p className="text-[10px] text-cream-muted mt-0.5">{r.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Crisis line */}
          <div className="bg-[#0D1117] border border-green/15 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Phone size={12} className="text-green" />
              <p className="text-xs font-semibold text-green">In crisis? You&apos;re not alone.</p>
            </div>
            <p className="text-[10px] text-cream-muted leading-relaxed">
              Samaritans: <span className="text-cream font-semibold">116 123</span>
              <br />
              Crisis Text Line: text <span className="text-cream font-semibold">SHOUT</span> to <span className="text-cream font-semibold">85258</span>
            </p>
          </div>

          {/* Tools */}
          <div>
            <p className="text-[10px] font-bold text-cream-muted uppercase tracking-widest mb-2">
              Wellbeing Tools
            </p>
            <button
              onClick={() => setShowBreathing(true)}
              className="w-full flex items-center gap-2.5 bg-surface rounded-xl border border-white/5 p-3 hover:border-green/20 transition-colors text-left mb-2"
            >
              <div className="w-7 h-7 bg-green-dim rounded-lg flex items-center justify-center">
                <Wind size={13} className="text-green" />
              </div>
              <div>
                <p className="text-xs font-semibold text-cream">Breathing Exercise</p>
                <p className="text-[10px] text-cream-muted">4-7-8 technique</p>
              </div>
            </button>
            <button
              onClick={() => setShowJournal(true)}
              className="w-full flex items-center gap-2.5 bg-surface rounded-xl border border-white/5 p-3 hover:border-green/20 transition-colors text-left"
            >
              <div className="w-7 h-7 bg-green-dim rounded-lg flex items-center justify-center">
                <BookOpen size={13} className="text-green" />
              </div>
              <div>
                <p className="text-xs font-semibold text-cream">Private Journal</p>
                <p className="text-[10px] text-cream-muted">Saved locally only</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
