"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

const ROLES = [
  {
    title: "AI Engineer",
    type: "Full-time · Remote (UK)",
    desc: "Build the AI layer that powers Ada (HR compliance assistant) and Olive (employee wellbeing companion). Fine-tune models on UK employment law, payroll rules, and financial guidance. Ship features that 100k+ employees will use daily.",
    skills: ["LLMs / prompt engineering", "RAG pipelines", "Python or TypeScript", "UK employment law interest"],
    hot: true,
  },
  {
    title: "Founding Engineer",
    type: "Full-time · Remote (UK)",
    desc: "Full-stack generalist who ships fast. Next.js, Supabase, Stripe, Resend — you'll touch every layer. Build payroll integrations, pension APIs, real-time dashboards, and employee-facing mobile experiences.",
    skills: ["Next.js / React", "PostgreSQL / Supabase", "Stripe integrations", "Ship-fast mentality"],
    hot: true,
  },
  {
    title: "Growth Lead",
    type: "Full-time · Remote (UK)",
    desc: "Own the pipeline from zero to 1,000 customers. Cold outreach, content, partnerships, product-led growth. You'll work directly with the founder to find what converts and double down.",
    skills: ["B2B SaaS growth", "Cold email / LinkedIn", "UK SME market", "Data-driven experimentation"],
    hot: false,
  },
];

const VALUES = [
  { icon: "🚀", title: "Ship daily", desc: "We deploy to production multiple times a day. No two-week sprints. No Jira." },
  { icon: "🧠", title: "AI-native", desc: "We use AI to build, not just as a feature. Claude, Cursor, and custom agents are part of the workflow." },
  { icon: "🇬🇧", title: "UK-first", desc: "We know HMRC, auto-enrolment, and salary sacrifice inside out. We build for Britain." },
  { icon: "💰", title: "Equity from day one", desc: "Early team members get meaningful equity. We're building something worth owning." },
];

export default function CareersClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;
    setLoading(true);
    try {
      await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, message }),
      });
      setSubmitted(true);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-cream font-sans">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-surface-border">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
              <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
            </svg>
          </div>
          <span className="font-display text-base font-bold tracking-tight">Paply</span>
        </Link>
        <Link href="/" className="text-xs text-cream-muted hover:text-cream transition-colors">
          ← Back to site
        </Link>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-12 pt-20 md:pt-28 pb-16">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 bg-coral-dim border border-coral/30 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
              <span className="text-xs font-semibold text-coral">We're hiring</span>
            </div>

            <h1 className="font-display font-bold leading-[1.08] tracking-tight mb-6" style={{ fontSize: "clamp(36px, 5vw, 64px)" }}>
              Build the future of<br />
              <span className="text-coral">people management.</span>
            </h1>

            <p className="text-lg text-cream-muted leading-relaxed mb-4 max-w-2xl">
              Paply is replacing five disconnected tools with one platform that shows UK founders what their people actually cost. We're small, we ship fast, and we use AI everywhere.
            </p>
            <p className="text-base text-cream-muted/70 leading-relaxed max-w-2xl">
              We're looking for people who want to build something real from the ground up. No corporate layers. No politics. Just shipping product and getting customers.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="px-6 md:px-12 pb-16">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
          {VALUES.map((v) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-surface border border-surface-border rounded-xl p-5"
            >
              <span className="text-2xl mb-3 block">{v.icon}</span>
              <p className="text-sm font-semibold text-cream mb-1">{v.title}</p>
              <p className="text-xs text-cream-muted leading-relaxed">{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Open roles */}
      <section className="px-6 md:px-12 pb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-bold text-cream text-2xl mb-6">Open roles</h2>
          <div className="space-y-4">
            {ROLES.map((r) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-surface border border-surface-border rounded-xl p-6 hover:border-coral/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-bold text-cream">{r.title}</h3>
                      {r.hot && (
                        <span className="text-[9px] font-bold text-coral bg-coral-dim border border-coral/30 rounded-full px-2 py-0.5 uppercase">
                          Priority
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-cream-muted">{r.type}</p>
                  </div>
                  <a
                    href="#apply"
                    className="flex-shrink-0 bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5"
                  >
                    Apply <ArrowRight size={12} />
                  </a>
                </div>
                <p className="text-sm text-cream-muted leading-relaxed mb-4">{r.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {r.skills.map((s) => (
                    <span key={s} className="text-[10px] text-cream/60 bg-surface-hover border border-surface-border rounded-full px-3 py-1">
                      {s}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Apply form */}
      <section id="apply" className="px-6 md:px-12 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="bg-surface border border-surface-border rounded-2xl p-8 md:p-10">
            <h2 className="font-display font-bold text-cream text-2xl mb-2">Get in touch</h2>
            <p className="text-sm text-cream-muted mb-6">
              Don't see the right role? We're always interested in exceptional people. Tell us what you'd build.
            </p>

            {submitted ? (
              <div className="bg-green-dim border border-green/20 rounded-xl p-6 text-center">
                <p className="text-green font-semibold text-lg mb-1">Thanks for reaching out ✓</p>
                <p className="text-sm text-cream-muted">
                  We'll get back to you within a few days. In the meantime, have a look around{" "}
                  <Link href="/" className="text-coral hover:underline">paply.io</Link>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-cream-muted mb-1.5">Name</label>
                    <input
                      type="text" value={name} onChange={(e) => setName(e.target.value)} required
                      className="w-full bg-background border border-surface-border rounded-lg px-4 py-3 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-cream-muted mb-1.5">Email</label>
                    <input
                      type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                      className="w-full bg-background border border-surface-border rounded-lg px-4 py-3 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
                      placeholder="you@email.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-cream-muted mb-1.5">Interested in</label>
                  <select
                    value={role} onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-background border border-surface-border rounded-lg px-4 py-3 text-sm text-cream outline-none focus:border-coral/40"
                  >
                    <option value="">Select a role…</option>
                    <option value="AI Engineer">AI Engineer</option>
                    <option value="Founding Engineer">Founding Engineer</option>
                    <option value="Growth Lead">Growth Lead</option>
                    <option value="Other">Something else</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-cream-muted mb-1.5">Tell us about yourself</label>
                  <textarea
                    value={message} onChange={(e) => setMessage(e.target.value)} rows={5}
                    className="w-full bg-background border border-surface-border rounded-lg px-4 py-3 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50 resize-y"
                    placeholder="What excites you about Paply? What would you build first? Links to your work, GitHub, LinkedIn — anything that shows what you can do."
                  />
                </div>
                <button
                  type="submit" disabled={loading}
                  className="bg-coral text-white font-semibold px-6 py-3 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? "Sending…" : <><span>Send application</span> <ArrowRight size={14} /></>}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* What we use */}
      <section className="px-6 md:px-12 pb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-bold text-cream text-lg mb-4">Our stack</h2>
          <div className="flex flex-wrap gap-2">
            {["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Stripe", "Resend", "Vercel", "Claude AI", "Framer Motion", "Recharts"].map((t) => (
              <span key={t} className="text-xs text-cream/50 bg-surface border border-surface-border rounded-full px-4 py-2">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-border px-6 py-8 text-center text-xs text-cream/25">
        © 2026 Paply Ltd · <Link href="/privacy" className="hover:text-cream/50">Privacy</Link> · <a href="mailto:hello@paply.io" className="hover:text-cream/50">hello@paply.io</a>
      </footer>
    </div>
  );
}
