"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function formatCompanyName(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function PersonalisedLandingPage() {
  const { company } = useParams<{ company: string }>();
  const searchParams = useSearchParams();
  const companyName = formatCompanyName(company ?? "your-company");
  const headcount = searchParams.get("h") ?? "20";
  const industry = searchParams.get("i") ?? "professional services";
  const avgSalary = Number(searchParams.get("s") ?? "35000");
  const utmSource = searchParams.get("utm_source") ?? "outreach";
  const utmMedium = searchParams.get("utm_medium") ?? "email";
  const utmCampaign = searchParams.get("utm_campaign") ?? "";

  // Quick cost estimates
  const hc = Number(headcount) || 20;
  const totalPayroll = hc * avgSalary;
  const employerNI = hc * Math.max(0, (avgSalary - 5000) * 0.138);
  const totalPeopleCost = totalPayroll + employerNI;
  const niSaving = hc * (avgSalary * 0.05 * 0.138); // 5% SS saving estimate
  const monthlyCost = Math.round(totalPeopleCost / 12);

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.from("leads").insert({
        email: email.trim().toLowerCase(),
        company_name: companyName,
        headcount,
        industry,
        source: `personalised_${utmSource}`,
        funnel_stage: "new",
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
      });
      fetch("/api/leads/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          company_name: companyName,
          headcount, role: "—", industry, phone: "—",
          source: `personalised_${utmSource}`,
        }),
      }).catch(() => {});
      setSubmitted(true);
    } catch {
      // continue
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-cream font-sans">
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-surface-border">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
              <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
            </svg>
          </div>
          <span className="font-display text-base font-bold tracking-tight">Paply</span>
        </Link>
      </nav>

      <section className="px-6 md:px-12 pt-16 md:pt-24 pb-16">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs text-coral font-semibold uppercase tracking-widest mb-4">
              Built for {companyName}
            </p>

            <h1
              className="font-display font-bold leading-[1.08] tracking-tight mb-6"
              style={{ fontSize: "clamp(32px, 5vw, 56px)" }}
            >
              Your {hc} people cost you<br />
              <span className="text-coral">£{monthlyCost.toLocaleString()}/month.</span><br />
              <span className="text-cream-muted" style={{ fontSize: "0.65em" }}>Do you know where the savings are?</span>
            </h1>

            {/* Estimate cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
              <div className="bg-surface border border-surface-border rounded-xl p-4">
                <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Headcount</p>
                <p className="text-xl font-bold text-cream font-display">{hc}</p>
              </div>
              <div className="bg-surface border border-surface-border rounded-xl p-4">
                <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Annual people cost</p>
                <p className="text-xl font-bold text-cream font-display font-mono">£{Math.round(totalPeopleCost).toLocaleString()}</p>
              </div>
              <div className="bg-surface border border-surface-border rounded-xl p-4">
                <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Employer NI</p>
                <p className="text-xl font-bold text-coral font-display font-mono">£{Math.round(employerNI).toLocaleString()}</p>
              </div>
              <div className="bg-surface border border-surface-border rounded-xl p-4">
                <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Potential NI saving</p>
                <p className="text-xl font-bold text-green font-display font-mono">£{Math.round(niSaving).toLocaleString()}/yr</p>
              </div>
            </div>

            <p className="text-sm text-cream-muted mb-8 max-w-lg leading-relaxed">
              These are estimates based on {hc} employees at £{avgSalary.toLocaleString()} average in {industry}.
              Paply shows you the exact breakdown — payroll, pensions, NI, salary sacrifice savings — all in one dashboard.
            </p>

            {submitted ? (
              <div className="bg-green-dim border border-green/20 rounded-xl p-5 max-w-md">
                <p className="text-green font-semibold mb-1">You&apos;re on the list ✓</p>
                <p className="text-sm text-cream-muted">
                  We&apos;ll be in touch shortly with your full people cost breakdown.
                </p>
              </div>
            ) : (
              <div className="max-w-md space-y-3">
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    required
                    className="flex-1 bg-surface border border-surface-border rounded-lg px-4 py-3.5 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-coral text-white font-semibold px-6 py-3.5 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap flex items-center gap-2"
                  >
                    {loading ? "Joining…" : <><span>Get your breakdown</span> <ArrowRight size={14} /></>}
                  </button>
                </form>
                <div className="flex items-center gap-4 text-xs text-cream-muted/60">
                  {["No credit card", "Cancel anytime", "50% founding offer"].map((t, i) => (
                    <span key={t} className="flex items-center gap-1">
                      {i > 0 && <span className="w-1 h-1 rounded-full bg-cream-muted/30 mr-1" />}
                      <Check size={10} className="text-green" />{t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* What Paply does */}
            <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: "📊", title: "See your real people costs", desc: "Salary + NI + pension + benefits in one view. No spreadsheets." },
                { icon: "💷", title: "Find NI savings", desc: "Salary sacrifice can save you thousands in employer National Insurance." },
                { icon: "📈", title: "Benchmark salaries", desc: "Know if you're overpaying before your best person gets poached." },
                { icon: "🤖", title: "Ask Ada anything", desc: "UK employment law, statutory pay, NI thresholds — instant answers." },
              ].map((f) => (
                <div key={f.title} className="bg-surface border border-surface-border rounded-xl p-5">
                  <span className="text-xl mb-2 block">{f.icon}</span>
                  <p className="text-sm font-semibold text-cream mb-1">{f.title}</p>
                  <p className="text-xs text-cream-muted leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <a
                href="https://calendly.com/jack-paply/paply-demo"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/[0.12] text-cream/70 px-6 py-3 rounded-full text-sm hover:text-cream hover:border-white/25 transition-all"
              >
                Or book a 15-min demo instead →
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-surface-border px-6 py-6 text-center text-xs text-cream/25">
        © 2026 Paply Ltd · <Link href="/privacy" className="hover:text-cream/50">Privacy</Link>
      </footer>
    </div>
  );
}
