"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Check, ArrowRight } from "lucide-react";

function WaitlistInner() {
  const searchParams = useSearchParams();
  const utmSource = searchParams.get("utm_source") ?? null;
  const utmMedium = searchParams.get("utm_medium") ?? null;
  const utmCampaign = searchParams.get("utm_campaign") ?? null;
  const referredBy = searchParams.get("ref") ?? null;

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState<number | null>(null);

  // Load Calendly widget
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      await supabase.from("leads").insert({
        email: email.trim().toLowerCase(),
        source: referredBy ? `waitlist_ref_${referredBy}` : "waitlist",
        funnel_stage: "new",
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        referred_by: referredBy,
      });
      fetch("/api/leads/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          company_name: "—", headcount: "—", role: "—", industry: "—", phone: "—",
          source: "waitlist",
        }),
      }).catch(() => {});
      setSubmitted(true);
      const { count: c } = await supabase
        .from("leads")
        .select("id", { count: "exact", head: true });
      if (c) setCount(c);
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-cream font-sans">
      {/* ── Nav ───────────────────────────────────────────── */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-surface-border">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
              <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
            </svg>
          </div>
          <span className="font-display text-base font-bold tracking-tight text-cream">Paply</span>
          <span className="text-[10px] font-bold text-white bg-coral rounded-full px-[7px] py-[2px] leading-tight" style={{ fontFamily: "'DM Mono', monospace" }}>beta</span>
        </Link>
        <Link href="/" className="text-xs text-cream-muted hover:text-cream transition-colors">
          ← Back to site
        </Link>
      </nav>

      {/* ── Hero + Calendly ───────────────────────────────── */}
      <section className="px-6 md:px-12 pt-16 md:pt-24 pb-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left — copy + form */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 bg-coral-dim border border-coral/30 rounded-full px-4 py-1.5 mb-8">
                <span className="w-1.5 h-1.5 rounded-full bg-coral animate-pulse" />
                <span className="text-xs font-semibold text-coral">Founding 100 — 50% off for life</span>
              </div>

              <h1
                className="font-display font-bold leading-[1.05] tracking-tight mb-6"
                style={{ fontSize: "clamp(36px, 5vw, 64px)" }}
              >
                <span className="text-cream">Finally know what</span><br />
                <span className="text-cream">your people </span>
                <span className="text-coral">cost.</span>
              </h1>

              <p className="text-base text-cream-muted leading-relaxed mb-3 max-w-lg">
                Payroll, benefits, benchmarking, and AI — in one flat-fee platform
                for UK small businesses. No per-employee charges. No five different logins.
              </p>

              <div className="bg-surface border border-surface-border rounded-xl p-5 mb-8">
                <p className="text-sm font-semibold text-cream mb-3">
                  🚀 First 100 founding companies get:
                </p>
                <ul className="space-y-2 mb-4">
                  {[
                    "50% off every plan — locked in for life",
                    "Onboarded right away to help shape the product",
                    "Cancel anytime before 1st August — no charge",
                    "Direct line to the founder for feedback",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-cream-muted">
                      <Check size={14} className="text-green flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
                {count !== null && count < 100 && (
                  <p className="text-xs text-coral font-semibold">
                    {100 - count} of 100 spots remaining
                  </p>
                )}
              </div>

              {submitted ? (
                <div className="bg-green-dim border border-green/20 rounded-xl p-5">
                  <p className="text-green font-semibold mb-1">You&apos;re on the list ✓</p>
                  <p className="text-sm text-cream-muted">
                    We&apos;ll be in touch soon.
                    {count && <span> You&apos;re #{count} to join.</span>}
                    {" "}Book a slot on the right to get started immediately.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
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
                      {loading ? "Joining…" : (
                        <>Join the waiting list <ArrowRight size={14} /></>
                      )}
                    </button>
                  </div>
                  {error && (
                    <p className="text-xs text-red-400">{error}</p>
                  )}
                  <p className="text-xs text-cream-muted/60 italic">
                    No credit card required. We&apos;ll email you when your spot opens up.
                  </p>
                </form>
              )}
            </motion.div>
          </div>

          {/* Right — Calendly */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="bg-surface border border-surface-border rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-surface-border">
                <p className="text-sm font-semibold text-cream">Book a demo</p>
                <p className="text-xs text-cream-muted mt-0.5">
                  15 mins with Jack — see Paply with your real numbers
                </p>
              </div>
              <div
                className="calendly-inline-widget"
                data-url="https://calendly.com/jack-paply/paply-demo?hide_event_type_details=1&hide_gdpr_banner=1&background_color=111418&text_color=F4F3EF&primary_color=FF4D3D"
                style={{ minWidth: "320px", height: "600px" }}
              />
            </div>
          </motion.div>
        </div>

        {/* Mobile Calendly link */}
        <div className="lg:hidden max-w-7xl mx-auto mt-8">
          <a
            href="https://calendly.com/jack-paply/paply-demo"
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-surface border border-surface-border rounded-xl p-5 text-center hover:border-coral/30 transition-colors"
          >
            <p className="text-sm font-semibold text-cream mb-1">📅 Book a 15-min demo</p>
            <p className="text-xs text-cream-muted">See Paply with your real numbers</p>
          </a>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────── */}
      <section className="px-6 md:px-12 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-10">
              <h2
                className="font-display font-bold text-cream mb-3"
                style={{ fontSize: "clamp(28px, 4vw, 44px)" }}
              >
                Simple pricing. No per-employee charges.
              </h2>
              <p className="text-cream-muted text-sm max-w-lg mx-auto">
                One flat fee. Everything included. Cancel anytime before 1st August — no charge.
                <br />
                <span className="text-coral font-semibold">Founding members: 50% off shown prices, locked in for life.</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
              {[
                {
                  name: "Starter",
                  price: 99,
                  founding: 49,
                  employees: "Up to 10 employees",
                  features: ["Full payroll", "Employee portal", "Ada AI assistant", "Pension tracking"],
                  href: "https://buy.stripe.com/7sY4gAddBbM2fiE8es9Zm00",
                  popular: false,
                },
                {
                  name: "Growth",
                  price: 199,
                  founding: 99,
                  employees: "Up to 50 employees",
                  features: ["Everything in Starter", "Benefits marketplace", "Salary sacrifice", "Benchmarking", "Earned wage access"],
                  href: "https://buy.stripe.com/dRmdRa4H503k4E02U89Zm01",
                  popular: true,
                },
                {
                  name: "Scale",
                  price: 399,
                  founding: 199,
                  employees: "Up to 250 employees",
                  features: ["Everything in Growth", "Advanced reporting", "Accountant portal", "Priority support", "Dedicated onboarding"],
                  href: "https://buy.stripe.com/8x2dRa2yX8zQ7QcdyM9Zm02",
                  popular: false,
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl p-7 flex flex-col border transition-all ${
                    plan.popular
                      ? "border-coral/30 bg-surface"
                      : "border-surface-border bg-surface hover:border-white/[0.12]"
                  }`}
                  style={plan.popular ? { boxShadow: "0 0 40px rgba(255,77,61,0.08), 0 1px 0 rgba(255,77,61,0.2) inset" } : undefined}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-coral text-white text-[11px] font-bold px-3 py-1 rounded-full">Most popular</span>
                    </div>
                  )}
                  <h3 className="font-display font-bold text-cream text-lg mb-1">{plan.name}</h3>
                  <p className="text-xs text-cream/35 mb-4">{plan.employees}</p>
                  <div className="flex items-end gap-2 mb-1">
                    <span className="font-display font-bold text-cream text-4xl">£{plan.founding}</span>
                    <span className="text-cream/35 text-sm mb-1.5">/mo</span>
                  </div>
                  <p className="text-xs text-cream-muted mb-5">
                    <span className="line-through text-cream-muted/50">£{plan.price}</span>
                    <span className="text-coral font-semibold ml-2">50% off — founding price</span>
                  </p>
                  <ul className="space-y-2.5 flex-1 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-cream/60">
                        <Check size={14} className={`flex-shrink-0 mt-0.5 ${plan.popular ? "text-coral" : "text-green"}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={plan.href}
                    className={`block w-full text-center font-semibold py-3 rounded-full text-sm transition-opacity hover:opacity-90 ${
                      plan.popular
                        ? "bg-coral text-white"
                        : "border border-white/[0.12] text-cream/70 hover:text-cream hover:border-white/25"
                    }`}
                    style={plan.popular ? { boxShadow: "0 4px 16px rgba(255,77,61,0.2)" } : undefined}
                  >
                    Get started →
                  </a>
                </div>
              ))}
            </div>

            <p className="text-center text-xs text-cream/30 mt-6">
              No credit card required for the waiting list. Cancel anytime before 1st August 2026 — no charge at all.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── What you get ──────────────────────────────────── */}
      <section className="px-6 md:px-12 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: "💳", title: "Payroll", desc: "HMRC-compliant UK payroll. RTI, pensions, payslips — processed, not just calculated." },
                { icon: "❤️", title: "Benefits", desc: "Health insurance, cycle-to-work, EV schemes, EAP. One marketplace, no broker." },
                { icon: "📊", title: "Benchmarking", desc: "Know if you're overpaying or underpaying. Real salary data by role, region, and industry." },
                { icon: "🤖", title: "AI assistant", desc: "Ask Ada anything about UK employment law, NI thresholds, or statutory pay." },
              ].map((item) => (
                <div key={item.title} className="bg-surface border border-surface-border rounded-xl p-6">
                  <span className="text-2xl mb-3 block">{item.icon}</span>
                  <p className="text-sm font-semibold text-cream mb-2">{item.title}</p>
                  <p className="text-xs text-cream-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-surface-border px-6 md:px-12 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-coral rounded-md flex items-center justify-center">
            <span className="text-white font-bold text-[9px]">P</span>
          </div>
          <span className="text-xs text-cream/25">© 2026 Paply Ltd</span>
        </div>
        <p className="text-xs text-cream/25">
          Paply is in beta — your feedback shapes what we build next.{" "}
          <a href="mailto:hello@paply.io" className="text-cream/40 hover:text-cream/60 transition-colors">hello@paply.io</a>
        </p>
        <div className="flex items-center gap-6 text-xs text-cream/25">
          <Link href="/privacy" className="hover:text-cream/50 transition-colors">Privacy</Link>
          <Link href="/terms" className="hover:text-cream/50 transition-colors">Terms</Link>
          <Link href="/security" className="hover:text-cream/50 transition-colors">Security</Link>
        </div>
      </footer>
    </div>
  );
}

export default function WaitlistClient() {
  return (
    <Suspense fallback={null}>
      <WaitlistInner />
    </Suspense>
  );
}
