"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import { Card } from "@/components/ui/Card";
import BookCallModal from "@/components/ai/BookCallModal";

interface Props {
  userEmail: string;
  userName: string;
  employeeCount: number;
  isPayrunConfigured: boolean;
}

function getDynamicSuggestions(employeeCount: number, isPayrunConfigured: boolean): string[] {
  if (employeeCount === 0) {
    return [
      "How do I add my first employee?",
      "What information do I need to onboard an employee?",
      "What is the employer NI rate for 2024/25?",
      "What are the IR35 rules for contractors?",
      "What is the current National Living Wage?",
    ];
  }
  if (!isPayrunConfigured) {
    return [
      "How do I run my first payroll?",
      "How do I handle statutory maternity pay?",
      "What is the employer NI rate for 2024/25?",
      "How much can I contribute to an employee pension tax-free?",
      "What are the IR35 rules for contractors?",
    ];
  }
  return [
    "What is the employer NI rate for 2024/25?",
    "How do I handle statutory maternity pay?",
    "What are the IR35 rules for contractors?",
    "How much can I contribute to an employee pension tax-free?",
    "What is the current National Living Wage?",
  ];
}

export default function AIPageClient({ userEmail, userName, employeeCount, isPayrunConfigured }: Props) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [showBookCall, setShowBookCall] = useState(false);

  const suggestions = getDynamicSuggestions(employeeCount, isPayrunConfigured);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const nextMessages = [...messages, { role: "user" as const, text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.text })),
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Request failed");
      }

      // Stream the response token by token
      setMessages((m) => [...m, { role: "assistant", text: "" }]);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        setMessages((m) => {
          const updated = [...m];
          updated[updated.length - 1] = {
            role: "assistant",
            text: updated[updated.length - 1].text + chunk,
          };
          return updated;
        });
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Sorry, something went wrong. Please try again." },
      ]);
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">AI Assistant</h1>
          <p className="text-sm text-cream-muted mt-0.5">Ask anything about payroll, HMRC, compliance, or your people costs.</p>
        </div>
        <button
          onClick={() => setShowBookCall(true)}
          className="flex items-center gap-2 px-4 py-2 bg-surface border border-surface-border rounded-xl text-sm font-medium text-cream hover:bg-surface-hover transition-colors"
        >
          <Phone size={15} strokeWidth={1.75} className="text-coral" />
          Book a call
        </button>
      </div>

      <div className="bg-surface border border-surface-border rounded-xl flex flex-col" style={{ height: "480px" }}>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 bg-coral/10 border border-coral/20 rounded-xl flex items-center justify-center">
                <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-6 h-6">
                  <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                  <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
                </svg>
              </div>
              <div>
                <p className="text-cream font-medium">Ask me anything about HR &amp; payroll</p>
                <p className="text-cream-muted text-sm mt-1">HMRC rules, compliance, people costs, and more.</p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-sm">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left text-xs text-cream-muted bg-surface-hover border border-surface-border rounded-lg px-3 py-2 hover:border-coral/30 hover:text-cream transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "bg-coral text-white"
                    : "bg-surface-hover border border-surface-border text-cream"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-surface-hover border border-surface-border rounded-xl px-4 py-2.5">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-cream-muted rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-cream-muted rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-cream-muted rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-surface-border p-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Ask about payroll, HMRC, compliance…"
            className="flex-1 bg-surface-hover border border-surface-border rounded-lg px-3 py-2 text-sm text-cream placeholder-cream-muted/50 outline-none focus:border-coral/40"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="bg-coral text-white rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "HMRC guidance", desc: "Up-to-date tax rules and thresholds" },
          { label: "Your payroll data", desc: "Answers grounded in your actual costs" },
          { label: "Employment law", desc: "UK compliance and statutory obligations" },
        ].map((c) => (
          <Card key={c.label}>
            <p className="font-semibold text-cream text-sm mb-1">{c.label}</p>
            <p className="text-xs text-cream-muted">{c.desc}</p>
          </Card>
        ))}
      </div>

      {showBookCall && (
        <BookCallModal
          userEmail={userEmail}
          userName={userName}
          onClose={() => setShowBookCall(false)}
        />
      )}
    </div>
  );
}
