"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Example = {
  prompt: string;
  tool: string;
  response: string;
};

const EXAMPLES: Example[] = [
  {
    prompt: "How much would salary sacrifice save us this year?",
    tool: "get_people_cost",
    response:
      "If your 8 eligible employees moved to salary sacrifice for pensions, you'd save **£8,160** in employer NI this year — £680/month. Want me to draft a memo for them?",
  },
  {
    prompt: "Give Sarah a 5% rise from October 1st.",
    tool: "request_pay_rise",
    response:
      "Queued for approval: Sarah Patel £42,000 → £44,100 effective 2026-10-01. Reason: 5% market adjustment. You'll see it in /approvals.",
  },
  {
    prompt: "Who on the team is at financial risk right now?",
    tool: "get_team_financial_health",
    response:
      "3 employees scoring under 50/100: Tom (38), Priya (44), Marco (49). Common signal: pension contributions below the 5% threshold. Suggest a 1:1 nudge?",
  },
  {
    prompt: "Show me everyone underpaid vs the UK benchmark.",
    tool: "compare_salary_to_benchmark",
    response:
      "4 below market for your sector (Hospitality, 11–50): Ella -8%, James -6%, Hari -5%, Min -5%. Total uplift to median = £12,400/yr. Want to draft offers?",
  },
];

const TYPE_MS = 22;
const PAUSE_BEFORE_RESPONSE_MS = 500;
const PAUSE_BEFORE_NEXT_MS = 4200;

export function PromptHero() {
  const [exampleIdx, setExampleIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const [userTouched, setUserTouched] = useState(false);
  const example = useMemo(() => EXAMPLES[exampleIdx], [exampleIdx]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Drive the type / show / advance cycle
  useEffect(() => {
    if (userTouched) return;
    // Reset state for new example
    setTyped("");
    setShowResponse(false);

    let cancelled = false;
    const text = example.prompt;
    let i = 0;

    function typeChar() {
      if (cancelled) return;
      if (i <= text.length) {
        setTyped(text.slice(0, i));
        i += 1;
        const t = setTimeout(typeChar, TYPE_MS);
        timersRef.current.push(t);
      } else {
        const t1 = setTimeout(() => {
          if (cancelled) return;
          setShowResponse(true);
        }, PAUSE_BEFORE_RESPONSE_MS);
        const t2 = setTimeout(() => {
          if (cancelled) return;
          setExampleIdx((n) => (n + 1) % EXAMPLES.length);
        }, PAUSE_BEFORE_RESPONSE_MS + PAUSE_BEFORE_NEXT_MS);
        timersRef.current.push(t1, t2);
      }
    }

    typeChar();
    return () => {
      cancelled = true;
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, [example, userTouched]);

  // If the user clicks into the input, pause the cycle
  function handleFocus() {
    setUserTouched(true);
    setTyped("");
    setShowResponse(false);
  }

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <div className="absolute inset-0 bg-ai-halo pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-6 pt-28 pb-24 sm:pt-36 sm:pb-32 lg:pt-44 lg:pb-40">
        <div className="flex flex-col items-center gap-10 text-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/80 backdrop-blur border border-surface-border text-cream-muted text-[11px] font-mono tracking-[0.14em] uppercase">
            <Sparkles size={11} className="text-coral" />
            AI-native HR for UK SMBs
          </div>

          {/* Headline */}
          <h1 className="text-display-2xl font-semibold tracking-tight text-cream max-w-4xl">
            Type a request.
            <br />
            <span className="gradient-text-ai">Paply runs it.</span>
          </h1>

          <p className="text-body-lg text-cream-muted max-w-xl leading-relaxed">
            The only UK HR platform your AI agents can drive. Payroll, benefits,
            people-cost — wired into Claude, ChatGPT, and Ada, our in-app copilot.
          </p>

          {/* Prompt input — the centerpiece */}
          <div className="w-full max-w-2xl pt-2">
            <form
              action="/signup"
              method="get"
              className="ai-border ai-border-spin rounded-2xl"
            >
              <div className="bg-surface-elevated rounded-2xl p-2 flex items-center gap-2 shadow-2xl">
                <input
                  type="text"
                  name="prompt"
                  aria-label="Ask Ada anything"
                  placeholder="Ask Paply anything…"
                  value={userTouched ? undefined : typed}
                  onFocus={handleFocus}
                  className={cn(
                    "flex-1 bg-transparent px-4 py-4 text-cream placeholder:text-cream-dim",
                    "text-base sm:text-lg focus:outline-none font-sans",
                    !userTouched && "caret"
                  )}
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className={cn(
                    "inline-flex items-center gap-2 px-5 h-12 rounded-xl",
                    "bg-coral text-white text-sm font-medium",
                    "hover:bg-coral-hover active:scale-[0.98] transition-all",
                    "glow-coral"
                  )}
                >
                  Run it
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Example chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={ex.prompt}
                  onClick={() => {
                    setUserTouched(false);
                    setExampleIdx(i);
                  }}
                  className={cn(
                    "text-xs font-mono px-2.5 py-1 rounded-md transition-colors",
                    "border",
                    i === exampleIdx && !userTouched
                      ? "bg-coral-dim border-coral/40 text-coral"
                      : "bg-surface border-surface-border text-cream-muted hover:text-cream hover:border-surface-border-strong"
                  )}
                >
                  {ex.prompt.slice(0, 36)}{ex.prompt.length > 36 ? "…" : ""}
                </button>
              ))}
            </div>

            {/* Response panel */}
            <div
              className={cn(
                "mt-6 text-left transition-all duration-500 ease-out-expo",
                showResponse && !userTouched ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
              )}
              aria-live="polite"
            >
              <div className="rounded-2xl border border-surface-border bg-surface-elevated/70 backdrop-blur p-5 shadow-xl">
                <div className="flex items-center gap-2 mb-3 pb-3 border-b border-surface-border">
                  <span className="text-[11px] font-mono tracking-wider uppercase text-violet">
                    tool_use
                  </span>
                  <code className="text-[11px] font-mono text-cream-muted">
                    {example.tool}()
                  </code>
                </div>
                <ResponseText text={example.response} />
                <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between text-[11px] text-cream-dim font-mono">
                  <span>Ada · paply.io/ai</span>
                  <span>{showResponse ? "0.42s" : ""}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Soft CTA row */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-surface border border-surface-border text-cream text-sm hover:bg-surface-hover hover:border-surface-border-strong"
            >
              Start free
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/mcp"
              className="inline-flex items-center gap-2 px-5 h-11 rounded-xl text-cream-muted text-sm hover:text-cream"
            >
              Or connect via MCP <code className="font-mono text-xs">→</code>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ResponseText({ text }: { text: string }) {
  // Render bold spans inline without dangerouslySetInnerHTML
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p className="text-cream text-body-md leading-relaxed">
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="text-coral font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}
