"use client";

import Link from "next/link";
import { ArrowRight, Boxes, Cpu, Gauge, Lock, MessageCircle, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { PromptHero } from "@/components/ds/PromptHero";
import { Eyebrow } from "@/components/ds/Eyebrow";
import { SectionHeader } from "@/components/ds/SectionHeader";
import { DSCard } from "@/components/ds/Card";
import { Stat } from "@/components/ds/Stat";

export default function AILandingPage() {
  return (
    <main className="min-h-screen bg-background text-cream font-sans">
      <Nav />
      <PromptHero />
      <Capabilities />
      <MCPSection />
      <Stats />
      <CTA />
      <Footer />
    </main>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-background/70 border-b border-surface-border/60">
      <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-lg bg-coral flex items-center justify-center font-semibold text-white text-sm tracking-tight">
            P
          </div>
          <span className="font-semibold tracking-tight text-cream">Paply</span>
        </Link>
        <nav className="hidden sm:flex items-center gap-6 text-sm text-cream-muted">
          <Link href="/mcp" className="hover:text-cream">MCP</Link>
          <Link href="/accountants" className="hover:text-cream">For accountants</Link>
          <Link href="/about" className="hover:text-cream">About</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center px-3 h-9 text-sm text-cream-muted hover:text-cream"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-coral text-white text-sm font-medium hover:bg-coral-hover transition-colors"
          >
            Start free
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </header>
  );
}

const CAPABILITIES = [
  {
    icon: <MessageCircle size={18} />,
    title: "Ada — your in-app copilot",
    body: "Sonnet 4.6 with 11 tools wired into your data. 'Give Sarah a 5% rise' — and it does.",
  },
  {
    icon: <Boxes size={18} />,
    title: "Payroll, real and HMRC-filed",
    body: "Payrun.io integration submits RTI on your behalf. Pension reports auto-generate.",
  },
  {
    icon: <Gauge size={18} />,
    title: "People-cost, live",
    body: "Salary + employer NI + pension cost in one number. NI-saving opportunity calculated continuously.",
  },
  {
    icon: <Wand2 size={18} />,
    title: "Salary benchmarking",
    body: "Anonymous network data across 1,800+ UK companies. See who you're underpaying before they leave.",
  },
  {
    icon: <ShieldCheck size={18} />,
    title: "Minimum wage compliance",
    body: "April-2026 NMW thresholds enforced in every salary change. Salary sacrifice can never push someone under.",
  },
  {
    icon: <Lock size={18} />,
    title: "RLS-scoped from day one",
    body: "Org isolation in Supabase. Tools are session-scoped — your AI can only read your data.",
  },
];

function Capabilities() {
  return (
    <section className="relative py-24 sm:py-32 border-t border-surface-border">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader
          eyebrow={<Eyebrow icon={<Sparkles size={11} />}>What it does</Eyebrow>}
          title={<>Built around the prompt, not the form.</>}
          subtitle="Every feature works as a tool your AI can call — or a page you can click."
          align="left"
        />
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CAPABILITIES.map((c) => (
            <DSCard key={c.title} variant="default" className="group hover:bg-surface-elevated transition-colors">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 w-9 h-9 rounded-lg bg-coral-dim text-coral flex items-center justify-center flex-shrink-0">
                  {c.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-cream">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-cream-muted leading-relaxed">{c.body}</p>
                </div>
              </div>
            </DSCard>
          ))}
        </div>
      </div>
    </section>
  );
}

function MCPSection() {
  return (
    <section className="relative py-24 sm:py-32 border-t border-surface-border bg-background-alt">
      <div className="mx-auto max-w-6xl px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <Eyebrow icon={<Cpu size={11} />}>For agent builders</Eyebrow>
          <h2 className="mt-4 text-display-md font-semibold tracking-tight text-cream">
            The first UK HR system with a working <span className="gradient-text-ai">MCP server</span>.
          </h2>
          <p className="mt-5 text-body-md text-cream-muted leading-relaxed">
            15 tools. Real payroll, real pensions, real approvals. Point Claude
            Desktop, ChatGPT, Cursor, or your own agent at <code className="font-mono text-coral">paply.io/api/mcp</code> and
            run your business in plain English.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <Link
              href="/mcp"
              className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-coral text-white text-sm font-medium hover:bg-coral-hover glow-coral"
            >
              Connect to Claude
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/docs/mcp"
              className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-surface-border text-cream text-sm hover:bg-surface-hover"
            >
              Read the docs
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-surface-border bg-surface-elevated overflow-hidden shadow-2xl">
          <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-surface-border bg-surface">
            <span className="w-2.5 h-2.5 rounded-full bg-cream-dim/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-cream-dim/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-cream-dim/40" />
            <span className="ml-3 text-[11px] font-mono text-cream-dim">claude_desktop_config.json</span>
          </div>
          <pre className="font-mono text-xs sm:text-sm leading-relaxed text-cream-muted p-5 overflow-x-auto">
{`{
  "mcpServers": {
    "paply": {
      "url": "https://paply.io/api/mcp",
      "headers": {
        "Authorization": "Bearer ${"${PAPLY_MCP_TOKEN}"}"
      }
    }
  }
}`}
          </pre>
          <div className="border-t border-surface-border px-5 py-3 flex items-center gap-2 text-[11px] font-mono text-cream-dim">
            <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
            15 tools available · scoped to your org
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="relative py-24 sm:py-32 border-t border-surface-border">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          <Stat label="Tools exposed" value="15" hint="MCP + Ada" />
          <Stat label="Avg NI saving" value="£680" hint="per month, 20-person team" trend="up" />
          <Stat label="UK benchmarks" value="1,800+" hint="companies in the network" />
          <Stat label="Setup time" value="9 min" hint="from sign-up to first payroll" />
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="relative py-28 sm:py-40 border-t border-surface-border overflow-hidden">
      <div className="absolute inset-0 bg-ai-halo pointer-events-none" />
      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-display-xl font-semibold tracking-tight text-cream">
          Stop clicking through HR.
          <br />
          <span className="gradient-text-ai">Just ask for it.</span>
        </h2>
        <p className="mt-6 text-body-lg text-cream-muted max-w-xl mx-auto">
          Free for the first 5 employees. No card. Three minutes to set up.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-coral text-white font-medium hover:bg-coral-hover glow-coral"
          >
            Start free
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center gap-2 px-6 h-12 rounded-xl border border-surface-border text-cream hover:bg-surface-hover"
          >
            Book a demo
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-surface-border py-10">
      <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-dim font-mono">
        <span>© {new Date().getFullYear()} Paply Ltd · Made in the UK</span>
        <div className="flex items-center gap-5">
          <Link href="/privacy" className="hover:text-cream">Privacy</Link>
          <Link href="/security" className="hover:text-cream">Security</Link>
          <Link href="/terms" className="hover:text-cream">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
