"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import Link from "next/link";
import {
  BarChart3,
  Scale,
  ShieldCheck,
  MessageCircle,
  Tag,
  Calculator,
  Menu,
  X,
  Check,
  Leaf,
  Briefcase,
  ShoppingBag,
  Users,
  Code2,
  HardHat,
  Stethoscope,
  GraduationCap,
  Truck,
  Sparkles,
  UtensilsCrossed,
  Palette,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  calcPeopleCost,
  fmtGBP,
  INDUSTRIES,
  REGIONS,
  type CalcResult,
  type CalcInputs,
} from "@/lib/peopleCostCalc";
import { useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CalcPrefill {
  industryLabel?: string;
  industryValue?: string;
  region?: string;
  headcountNum?: number;
  avgSalary?: number;
  calcResult?: CalcResult;
}

interface LeadForm {
  email: string;
  phone: string;
  companyName: string;
  headcount: string;
  role: string;
  industry: string;
}

interface FormErrors {
  email?: string;
  phone?: string;
  companyName?: string;
  headcount?: string;
  role?: string;
  industry?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizePath(data: number[], w: number, h: number, pad = 10): string {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: pad + (1 - (v - min) / range) * (h - pad * 2),
  }));
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const cpx = ((pts[i - 1].x + pts[i].x) / 2).toFixed(1);
    d += ` C ${cpx} ${pts[i - 1].y.toFixed(1)} ${cpx} ${pts[i].y.toFixed(1)} ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
  }
  return d;
}

function normalizeArea(data: number[], w: number, h: number, pad = 10): string {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: pad + (1 - (v - min) / range) * (h - pad * 2),
  }));
  let d = `M ${pts[0].x.toFixed(1)} ${h} L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const cpx = ((pts[i - 1].x + pts[i].x) / 2).toFixed(1);
    d += ` C ${cpx} ${pts[i - 1].y.toFixed(1)} ${cpx} ${pts[i].y.toFixed(1)} ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
  }
  d += ` L ${pts[pts.length - 1].x.toFixed(1)} ${h} Z`;
  return d;
}

function useCountUp(target: number, started: boolean, duration = 2200): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    setVal(0);
    const steps = 72;
    const step = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { setVal(target); clearInterval(timer); }
      else setVal(Math.round(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [started, target, duration]);
  return val;
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.65, delay, ease: [0.21, 0.47, 0.32, 0.98] },
  }),
};

function FadeSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show"
      viewport={{ once: true, margin: "-80px" }} custom={delay} variants={fadeUp}>
      {children}
    </motion.div>
  );
}

// ─── LOGO (reusable) ──────────────────────────────────────────────────────────

function PaplyLogo({ size = 8 }: { size?: number }) {
  return (
    <div className={`w-${size} h-${size} bg-coral rounded-lg flex items-center justify-center flex-shrink-0`}>
      <svg viewBox="0 0 20 20" fill="white" style={{ width: size * 2, height: size * 2 }}>
        <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
      </svg>
    </div>
  );
}

// ─── EARLY ACCESS MODAL ───────────────────────────────────────────────────────

const BLANK_FORM: LeadForm = { email: "", phone: "", companyName: "", headcount: "", role: "", industry: "" };

const INPUT_CLS = "w-full bg-background border border-white/[0.10] rounded-xl px-4 py-3 text-sm text-cream placeholder-cream/25 focus:outline-none focus:border-coral/50 focus:ring-1 focus:ring-coral/30 transition-colors";
const SELECT_CLS = "w-full bg-background border border-white/[0.10] rounded-xl px-4 py-3 text-sm text-cream focus:outline-none focus:border-coral/50 focus:ring-1 focus:ring-coral/30 transition-colors appearance-none cursor-pointer";

function EarlyAccessModal({
  open, onClose, onSuccess, prefill,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  prefill?: CalcPrefill;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<LeadForm>(BLANK_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Reset on open — pre-fill industry from calculator if provided
  useEffect(() => {
    if (open) {
      setStep(1);
      setForm({ ...BLANK_FORM, industry: prefill?.industryLabel ?? "" });
      setErrors({});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Lock body scroll
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  function validate(): boolean {
    const e: FormErrors = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid work email required";
    if (!form.phone.trim()) e.phone = "Phone number required";
    if (!form.companyName.trim()) e.companyName = "Company name required";
    if (!form.headcount) e.headcount = "Please select headcount";
    if (!form.role) e.role = "Please select your role";
    if (!form.industry) e.industry = "Please select your industry";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleStep1() {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const supabase = createClient();
      await supabase.from("leads").insert({
        email: form.email,
        phone: form.phone,
        company_name: form.companyName,
        headcount: form.headcount,
        role: form.role,
        industry: form.industry,
        source: "landing_page",
        calc_headcount: prefill?.headcountNum ?? null,
        calc_avg_salary: prefill?.avgSalary ?? null,
        calc_industry: prefill?.industryValue ?? null,
        calc_region: prefill?.region ?? null,
        calc_total_cost: prefill?.calcResult?.totalPeopleCost ?? null,
        calc_turnover_cost: prefill?.calcResult?.turnoverCost ?? null,
        calc_ni_saving: prefill?.calcResult?.niSavingOpportunity ?? null,
      });
    } catch {
      // Continue to step 2 even if insert fails
    }
    setSubmitting(false);
    setStep(2);
  }

  function handleDone() {
    if (prefill?.calcResult) {
      setStep(3);
    } else {
      onSuccess("You're on the list. See you soon. 🎉");
    }
  }

  function set(field: keyof LeadForm) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
    };
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(8,11,15,0.85)", backdropFilter: "blur(12px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/[0.08] shadow-2xl"
            style={{ backgroundColor: "#111418", borderTop: "2px solid #FF4D3D" }}
          >
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-cream/40 hover:text-cream hover:bg-white/[0.06] transition-colors z-10"
              aria-label="Close"
            >
              <X size={16} />
            </button>

            <div className="p-7">
              {/* Progress */}
              <div className="flex items-center gap-3 mb-7">
                {[1, 2].map((s) => (
                  <div key={s} className="flex items-center gap-3">
                    {s > 1 && <div className="h-px w-8 bg-white/[0.08]" />}
                    <div className={`flex items-center gap-2 ${s === step ? "opacity-100" : s < step ? "opacity-70" : "opacity-30"}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        s < step ? "bg-green text-background" : s === step ? "bg-coral text-white" : "border border-white/20 text-cream/40"
                      }`}>
                        {s < step ? <Check size={12} /> : s}
                      </div>
                      <span className="text-xs text-cream/50 hidden sm:block">{s === 1 ? "About you" : "Book demo"}</span>
                    </div>
                  </div>
                ))}
              </div>

              {step === 1 && (
                <>
                  <h2 className="font-display font-bold text-cream text-2xl mb-2">Get early access to Paply</h2>
                  <p className="text-sm text-cream/45 mb-6 leading-relaxed">Join the founders who finally know what their people cost.</p>

                  <div className="space-y-3.5">
                    <div>
                      <input type="email" placeholder="you@company.com" value={form.email} onChange={set("email")} className={INPUT_CLS} />
                      {errors.email && <p className="text-xs text-coral mt-1">{errors.email}</p>}
                    </div>
                    <div>
                      <input type="tel" placeholder="+44 7700 900000" value={form.phone} onChange={set("phone")} className={INPUT_CLS} />
                      {errors.phone && <p className="text-xs text-coral mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <input type="text" placeholder="Your company name" value={form.companyName} onChange={set("companyName")} className={INPUT_CLS} />
                      {errors.companyName && <p className="text-xs text-coral mt-1">{errors.companyName}</p>}
                    </div>
                    <div>
                      <div className="relative">
                        <select value={form.headcount} onChange={set("headcount")} className={SELECT_CLS}>
                          <option value="">Headcount</option>
                          {["1–5 employees", "6–15 employees", "16–50 employees", "51–100 employees", "101–250 employees", "250+ employees"].map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-cream/30">
                          <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                      </div>
                      {errors.headcount && <p className="text-xs text-coral mt-1">{errors.headcount}</p>}
                    </div>
                    <div>
                      <div className="relative">
                        <select value={form.role} onChange={set("role")} className={SELECT_CLS}>
                          <option value="">Your role</option>
                          {["Co-Founder", "CEO / MD", "Operations Manager", "HR Manager", "Finance Manager", "Employee"].map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-cream/30">
                          <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                      </div>
                      {errors.role && <p className="text-xs text-coral mt-1">{errors.role}</p>}
                    </div>
                    <div>
                      <div className="relative">
                        <select value={form.industry} onChange={set("industry")} className={SELECT_CLS}>
                          <option value="">Your industry</option>
                          {["Professional Services", "Hospitality & Food", "Tech & Software", "Construction", "Retail", "Healthcare", "Education", "Logistics & Transport", "Hair, Beauty & Fitness", "Recruitment", "Accountancy", "Creative & Media"].map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-cream/30">
                          <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                      </div>
                      {errors.industry && <p className="text-xs text-coral mt-1">{errors.industry}</p>}
                    </div>
                  </div>

                  <button
                    onClick={handleStep1}
                    disabled={submitting}
                    className="mt-6 w-full bg-coral text-white font-semibold py-3.5 rounded-xl text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                    style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.22)" }}
                  >
                    {submitting ? "Saving..." : "Continue →"}
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="font-display font-bold text-cream text-2xl mb-2">Book your 20-minute demo</h2>
                  <p className="text-sm text-cream/45 mb-5 leading-relaxed">
                    We&apos;ll show you exactly what Paply can do for{" "}
                    <span className="text-cream/70">{form.companyName}</span>. Pick a time that works.
                  </p>

                  <div className="rounded-xl overflow-hidden border border-white/[0.07]" style={{ minHeight: 580 }}>
                    <iframe
                      src="https://calendly.com/jack-paply/paply-demo?embed_type=Inline&hide_gdpr_banner=1&background_color=111418&text_color=F4F3EF&primary_color=FF4D3D"
                      width="100%"
                      height="580"
                      frameBorder="0"
                      title="Book a Paply demo"
                      className="block"
                    />
                  </div>

                  <p className="text-xs text-cream/25 text-center mt-3 leading-relaxed">
                    Prefer email? We&apos;ll be in touch at{" "}
                    <span className="text-cream/40">{form.email}</span> within 24 hours.
                  </p>

                  <button
                    onClick={handleDone}
                    className="mt-4 w-full border border-white/[0.10] text-cream/70 font-medium py-3 rounded-xl text-sm hover:border-white/20 hover:text-cream transition-all"
                  >
                    Done — I&apos;ve booked my demo
                  </button>
                </>
              )}

              {step === 3 && prefill?.calcResult && (
                <>
                  <h2 className="font-display font-bold text-cream text-2xl mb-1">You&apos;re all set 🎉</h2>
                  <p className="text-sm text-cream/45 mb-6">While you wait for your demo — here&apos;s your cost snapshot:</p>

                  <div className="grid grid-cols-1 gap-3 mb-6">
                    {[
                      { label: "Total people cost", value: fmtGBP(prefill.calcResult.totalPeopleCost), sub: "salary + NI + pension" },
                      { label: "Annual turnover risk", value: fmtGBP(prefill.calcResult.turnoverCost), sub: "estimated replacement cost" },
                      { label: "NI savings opportunity", value: fmtGBP(prefill.calcResult.niSavingOpportunity), sub: "via salary sacrifice", green: true },
                    ].map((card) => (
                      <div key={card.label} className="flex items-center justify-between rounded-xl border border-white/[0.07] px-4 py-3" style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
                        <div>
                          <p className="text-xs text-cream/40 uppercase tracking-wider">{card.label}</p>
                          <p className="text-xs text-cream/40 mt-0.5">{card.sub}</p>
                        </div>
                        <p className={`text-xl font-bold font-display ${card.green ? "text-green" : "text-coral"}`}>{card.value}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-sm text-cream/50 text-center mb-5 leading-relaxed">
                    Paply will show you how to act on all of this.
                  </p>

                  <button
                    onClick={() => onSuccess("Demo booked. We'll see you soon! 🎉")}
                    className="w-full bg-coral text-white font-semibold py-3.5 rounded-xl text-sm hover:opacity-90 transition-opacity"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      className="fixed bottom-6 right-6 z-[90] flex items-center gap-3 rounded-2xl border border-white/[0.08] px-5 py-3.5 shadow-2xl"
      style={{ backgroundColor: "#111418" }}
    >
      <div className="w-8 h-8 rounded-full bg-green/15 border border-green/25 flex items-center justify-center flex-shrink-0">
        <Check size={14} className="text-green" />
      </div>
      <p className="text-sm text-cream">{message}</p>
      <button onClick={onDismiss} className="ml-2 text-cream/30 hover:text-cream/60 transition-colors">
        <X size={14} />
      </button>
    </motion.div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────

function NavBar({ onCtaClick }: { onCtaClick: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links: { label: string; href: string }[] = [
    { label: "Product", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Calculator", href: "/intelligence" },
    { label: "Blog", href: "/blog" },
    { label: "Become a Partner", href: "/accountants" },
    { label: "About", href: "/about" },
  ];

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-white/[0.08]" : ""}`}
        style={{ backgroundColor: "rgba(8,11,15,0.92)", backdropFilter: "blur(20px)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <PaplyLogo size={8} />
              <span className="font-display font-bold text-base text-cream">Paply</span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {links.map((l) => (
                l.label === "Become a Partner" ? (
                  <Link key={l.label} href={l.href}
                    className="flex items-center gap-1.5 text-sm text-cream/60 hover:text-cream transition-colors">
                    <div className="w-4 h-4 bg-coral rounded flex items-center justify-center flex-shrink-0">
                      <svg viewBox="0 0 20 20" fill="white" style={{ width: 9, height: 9 }}>
                        <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
                      </svg>
                    </div>
                    {l.label}
                  </Link>
                ) : (
                  <Link key={l.label} href={l.href}
                    target={l.href.startsWith("http") ? "_blank" : undefined}
                    rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="text-sm text-cream/60 hover:text-cream transition-colors">
                    {l.label}
                  </Link>
                )
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Link href="/login" className="text-sm text-cream/70 hover:text-cream transition-colors px-4 py-2">
                Sign in
              </Link>
              <button
                onClick={onCtaClick}
                className="text-sm font-semibold bg-coral text-white px-5 py-2 rounded-full hover:opacity-90 transition-opacity"
                style={{ boxShadow: "0 4px 16px rgba(255,77,61,0.25)" }}
              >
                Get early access
              </button>
            </div>

            <button className="md:hidden p-2 text-cream/60 hover:text-cream transition-colors"
              onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle menu">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}
            className="fixed top-16 inset-x-0 z-40 border-b border-white/[0.06]"
            style={{ backgroundColor: "#080B0F" }}
          >
            <div className="px-4 py-6 space-y-4">
              {links.map((l) => (
                <Link key={l.label} href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  className="flex items-center gap-2 text-base text-cream/70 hover:text-cream transition-colors py-2"
                  onClick={() => setMobileOpen(false)}>
                  {l.label === "Become a Partner" && (
                    <div className="w-5 h-5 bg-coral rounded flex items-center justify-center flex-shrink-0">
                      <svg viewBox="0 0 20 20" fill="white" style={{ width: 11, height: 11 }}>
                        <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
                      </svg>
                    </div>
                  )}
                  {l.label}
                </Link>
              ))}
              <div className="pt-4 space-y-3 border-t border-white/[0.06]">
                <Link href="/login" className="block text-center py-2.5 text-cream/70 border border-white/10 rounded-full">
                  Sign in
                </Link>
                <button onClick={() => { setMobileOpen(false); onCtaClick(); }}
                  className="w-full py-2.5 font-semibold bg-coral text-white rounded-full"
                  style={{ boxShadow: "0 4px 16px rgba(255,77,61,0.25)" }}>
                  Get early access
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── HERO DASHBOARD ───────────────────────────────────────────────────────────

const COST_DATA = [14200, 14800, 15100, 15600, 16200, 16800, 17200, 17600, 18000, 18200, 18350, 18420];
const BENEFITS_DATA = [3200, 3400, 3600, 3800, 4000, 4200, 4400, 4600, 4800, 5000, 5100, 5200];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BENCH_ROWS = [
  { dept: "Engineering", salary: "£52,000", pct: "-10%", col: "coral" },
  { dept: "Marketing",   salary: "£38,000", pct: "+2%",  col: "green" },
  { dept: "Sales",       salary: "£35,000", pct: "-17%", col: "coral" },
  { dept: "Operations",  salary: "£32,000", pct: "+5%",  col: "green" },
];

function HeroDashboard() {
  const W = 520; const H = 110;
  const costPath = normalizePath(COST_DATA, W, H);
  const benefitsPath = normalizePath(BENEFITS_DATA, W, H);
  const costArea = normalizeArea(COST_DATA, W, H);
  const benefitsArea = normalizeArea(BENEFITS_DATA, W, H);

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl" style={{ backgroundColor: "#0D1117" }}>
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <PaplyLogo size={6} />
          <span className="text-xs font-semibold text-cream font-display">Paply</span>
          <span className="text-xs text-cream/30 mx-1">/</span>
          <span className="text-xs text-cream/50">Dashboard</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-green/10 border border-green/20 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green" /><span className="text-[10px] text-green font-medium">Live</span>
          </div>
          <div className="w-6 h-6 rounded-full bg-coral/20 border border-coral/30 flex items-center justify-center">
            <span className="text-[9px] font-bold text-coral">JD</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-0 border-b border-white/[0.06]">
        {[
          { label: "People cost this month", value: "£18,420", sub: "↑ 3.4% vs last month", col: "#FF4D3D" },
          { label: "Headcount", value: "20", sub: "2 contractors", col: "#F4F3EF" },
          { label: "Next payroll", value: "4 days", sub: "28 May 2026", col: "#F4F3EF" },
          { label: "Benefits active", value: "6", sub: "£4,280 savings/yr", col: "#00E27A" },
        ].map((card, i) => (
          <div key={i} className={`px-4 py-4 ${i < 3 ? "border-r border-white/[0.06]" : ""}`}>
            <p className="text-[10px] text-cream/40 mb-1.5 font-medium uppercase tracking-wider">{card.label}</p>
            <p className="text-lg font-bold font-display" style={{ color: card.col }}>{card.value}</p>
            <p className="text-[10px] mt-0.5" style={{ color: "rgba(244,243,239,0.35)" }}>{card.sub}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-0">
        <div className="col-span-3 p-4 border-r border-white/[0.06]">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-semibold text-cream/80">People cost trend</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5"><span className="w-2 h-0.5 rounded bg-coral" /><span className="text-[9px] text-cream/40">Total cost</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-0.5 rounded bg-green" /><span className="text-[9px] text-cream/40">Benefits</span></div>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: 90 }}>
            <defs>
              <linearGradient id="coralGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF4D3D" stopOpacity="0.18" /><stop offset="100%" stopColor="#FF4D3D" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="greenGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00E27A" stopOpacity="0.15" /><stop offset="100%" stopColor="#00E27A" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={f} x1={0} y1={H * f} x2={W} y2={H * f} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
            ))}
            <path d={costArea} fill="url(#coralGrad2)" />
            <path d={benefitsArea} fill="url(#greenGrad2)" />
            <path d={costPath} fill="none" stroke="#FF4D3D" strokeWidth={2} strokeLinejoin="round" />
            <path d={benefitsPath} fill="none" stroke="#00E27A" strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          <div className="flex justify-between mt-1 px-2.5">
            {MONTHS.filter((_, i) => i % 2 === 0).map((m) => (<span key={m} className="text-[8px] text-cream/25">{m}</span>))}
          </div>
        </div>
        <div className="col-span-2 p-4">
          <p className="text-[11px] font-semibold text-cream/80 mb-3">Salary benchmarking</p>
          <div className="space-y-2.5">
            {BENCH_ROWS.map((row) => (
              <div key={row.dept} className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-medium text-cream/80">{row.dept}</p>
                  <p className="text-[9px] font-mono text-cream/35">{row.salary}</p>
                </div>
                <div className="text-[9px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ color: row.col === "coral" ? "#FF4D3D" : "#00E27A", backgroundColor: row.col === "coral" ? "rgba(255,77,61,0.12)" : "rgba(0,226,122,0.10)" }}>
                  {row.pct}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function HeroSection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-4 overflow-hidden" style={{ backgroundColor: "#080B0F" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(255,77,61,0.08) 0%, transparent 70%)" }} />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(255,77,61,0.06) 0%, transparent 70%)" }} />

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 border border-white/[0.08] rounded-full px-4 py-1.5 text-xs text-cream/50">
            <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
            Now in early access for UK small businesses
          </div>
        </motion.div>

        <div className="text-center mb-8">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="font-display font-bold leading-[1.05] tracking-tight" style={{ fontSize: "clamp(44px, 7vw, 88px)" }}>
            <span className="text-cream">Finally know what</span><br />
            <span className="text-cream">your people </span><span className="text-coral">cost.</span>
          </motion.h1>
        </div>

        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.2 }}
          className="text-center mx-auto mb-10 leading-relaxed"
          style={{ maxWidth: 540, fontSize: 18, color: "rgba(244,243,239,0.55)", lineHeight: 1.75 }}>
          See what your people actually cost, whether salaries are competitive, and what levers you can pull — all in one place.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
          <button onClick={onCtaClick}
            className="w-full sm:w-auto text-center font-semibold bg-coral text-white px-7 py-3.5 rounded-full text-base hover:opacity-90 transition-opacity"
            style={{ boxShadow: "0 8px 32px rgba(255,77,61,0.25)" }}>
            Get early access
          </button>
          <Link href="#features"
            className="w-full sm:w-auto text-center border border-white/[0.12] text-cream/70 px-7 py-3.5 rounded-full text-base hover:border-white/25 hover:text-cream transition-all">
            See how it works →
          </Link>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }}
          className="flex items-center justify-center gap-4 mb-16 flex-wrap">
          {["HMRC compliant", "Flat fee pricing", "Cancel anytime"].map((badge, i) => (
            <span key={badge} className="flex items-center gap-3 text-xs text-cream/35">
              {i > 0 && <span className="w-1 h-1 rounded-full bg-cream/20" />}
              <span className="flex items-center gap-1.5"><Check size={11} className="text-green" />{badge}</span>
            </span>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }} className="relative">
          <div className="absolute inset-0 -z-10 rounded-3xl blur-3xl" style={{ background: "radial-gradient(ellipse 60% 40% at 50% 60%, rgba(255,77,61,0.12) 0%, transparent 70%)", transform: "translateY(10%) scale(1.1)" }} />
          <div style={{ transform: "perspective(1200px) rotateX(4deg)", transformOrigin: "center top" }}>
            <HeroDashboard />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── SOCIAL PROOF BAR — MARQUEE ───────────────────────────────────────────────

const ALL_SECTORS = [
  { icon: Briefcase,       label: "Professional Services" },
  { icon: UtensilsCrossed, label: "Hospitality & Food" },
  { icon: Code2,           label: "Tech & Software" },
  { icon: HardHat,         label: "Construction" },
  { icon: ShoppingBag,     label: "Retail" },
  { icon: Stethoscope,     label: "Healthcare" },
  { icon: GraduationCap,   label: "Education" },
  { icon: Truck,           label: "Logistics & Transport" },
  { icon: Sparkles,        label: "Hair, Beauty & Fitness" },
  { icon: Users,           label: "Recruitment" },
  { icon: Calculator,      label: "Accountancy" },
  { icon: Palette,         label: "Creative & Media" },
];

function SocialProofBar() {
  // Duplicate for seamless loop
  const doubled = [...ALL_SECTORS, ...ALL_SECTORS];
  return (
    <section className="py-10 border-y border-white/[0.06] overflow-hidden" style={{ backgroundColor: "#111418" }}>
      <FadeSection>
        <p className="text-center text-xs font-medium text-cream/30 uppercase tracking-widest mb-6">
          Built for founders across 12 sectors
        </p>
      </FadeSection>
      <div className="marquee-wrapper overflow-hidden">
        <div className="marquee-track flex gap-3 w-max">
          {doubled.map(({ icon: Icon, label }, i) => (
            <div key={i} className="flex items-center gap-2 border border-white/[0.07] rounded-full px-4 py-2 flex-shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
              <Icon size={13} className="text-cream/35" />
              <span className="text-sm text-cream/50 whitespace-nowrap">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PROBLEM ──────────────────────────────────────────────────────────────────

function ProblemSection() {
  const counterRef = useRef<HTMLDivElement>(null);
  const inView = useInView(counterRef, { once: true, margin: "-100px" });
  const count = useCountUp(8000, inView);

  return (
    <section className="py-28 md:py-36 px-4 overflow-hidden" style={{ backgroundColor: "#080B0F" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
          <FadeSection>
            <div ref={counterRef} className="text-center md:text-left">
              <div className="font-display font-bold leading-none mb-6" style={{ fontSize: "clamp(80px, 12vw, 130px)", color: "#FF4D3D" }}>
                £{count.toLocaleString("en-GB")}
              </div>
              <p className="text-lg md:text-xl text-cream/55 leading-relaxed max-w-sm mx-auto md:mx-0">
                Left on the table every year by the average 20-person UK business in unclaimed savings and missed efficiencies.
              </p>
            </div>
          </FadeSection>
          <div className="space-y-6">
            {[
              "You don't know what your people actually cost. You're guessing.",
              "You're paying market rate. Or are you? You have no idea.",
              "Salary sacrifice, NI savings, benefits ROI — untouched because nobody made it easy.",
            ].map((text, i) => (
              <FadeSection key={i} delay={i * 0.1}>
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ backgroundColor: "rgba(255,77,61,0.12)" }}>
                    <X size={13} className="text-coral" />
                  </div>
                  <p className="text-base md:text-lg text-cream/70 leading-relaxed">{text}</p>
                </div>
              </FadeSection>
            ))}
          </div>
        </div>
        <FadeSection delay={0.3}>
          <div className="mt-24 text-center">
            <p className="italic text-lg text-cream/30 mb-4">There&apos;s a better way.</p>
            <div className="relative mx-auto w-24 h-px overflow-hidden">
              <motion.div className="absolute inset-0 bg-coral" initial={{ scaleX: 0, originX: 0 }}
                whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.4 }} />
            </div>
          </div>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FEATURES — 6 CARDS ───────────────────────────────────────────────────────

function FeaturesSection({ onCtaClick }: { onCtaClick: () => void }) {
  const cards = [
    {
      icon: BarChart3,
      title: "CFO Dashboard",
      badge: null,
      desc: "See your total people cost in real time — broken down by team, department, and benefit type. The number every founder needs but never had.",
      mini: (
        <div className="mt-5 rounded-xl p-4 border border-white/[0.06]" style={{ backgroundColor: "#080B0F" }}>
          <p className="text-[10px] text-cream/35 mb-1">Total people cost</p>
          <p className="text-xl font-bold font-display text-coral">£18,420</p>
          <p className="text-[10px] text-cream/25 mt-0.5">this month · ↑ 3.4%</p>
        </div>
      ),
    },
    {
      icon: Scale,
      title: "Salary Benchmarking",
      badge: null,
      desc: "Compare your salaries against 1,830+ UK companies by industry, region, and size. Know if you're competitive before your best employee resigns.",
      mini: (
        <div className="mt-5 rounded-xl p-3 border border-white/[0.06]" style={{ backgroundColor: "#080B0F" }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-cream/70">Engineering</p>
              <p className="text-[10px] font-mono text-cream/30">£52,000</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-coral/10 text-coral border border-coral/20">Below market −10%</span>
          </div>
        </div>
      ),
    },
    {
      icon: ShieldCheck,
      title: "Payroll",
      badge: <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/20 ml-2">Coming soon</span>,
      desc: "Run HMRC-compliant payroll in under 20 minutes. RTI submissions, auto enrolment, digital payslips — handled automatically, every time. We're building the most compliant, simplest payroll in the UK. Join the waitlist to be first.",
      mini: (
        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-green/10 border border-green/20 rounded-full px-2.5 py-1">
            <Check size={10} className="text-green" />
            <span className="text-[10px] font-medium text-green">RTI submitted</span>
          </div>
          <span className="text-[10px] text-cream/30">28 May 2026</span>
        </div>
      ),
    },
    {
      icon: Tag,
      title: "Perks & Discounts",
      badge: null,
      desc: "Give your team access to hundreds of exclusive discounts — restaurants, retail, travel, gyms, and more. Big-business benefits on an SME budget.",
      mini: (
        <div className="mt-5 flex flex-wrap gap-2">
          {["🍔 Dining −25%", "🎬 Entertainment −30%", "✈️ Travel −15%"].map((pill) => (
            <span key={pill} className="text-[10px] text-cream/50 border border-white/[0.06] rounded-full px-2.5 py-1">{pill}</span>
          ))}
        </div>
      ),
    },
    {
      icon: MessageCircle,
      title: "Meet Ada & Olive",
      badge: null,
      desc: "Ada is your AI HR and compliance expert — ask her anything about HMRC, employment law, or people costs. Olive is your team's wellbeing companion — signposting physical, mental, and financial health resources when your people need them most.",
      mini: (
        <div className="mt-5 space-y-2">
          {[
            { letter: "A", color: "#FF4D3D", bg: "bg-coral", text: "Your employer NI this month is £3,240. Here's how to reduce it..." },
            { letter: "O", color: "#00E27A", bg: "bg-green",  text: "I'm here 🌿 How are you feeling today?" },
          ].map((b) => (
            <div key={b.letter} className="rounded-xl p-3 border border-white/[0.06] flex items-start gap-2" style={{ backgroundColor: "#080B0F" }}>
              <div className={`w-5 h-5 rounded-full ${b.bg} flex-shrink-0 flex items-center justify-center`}>
                <span className="text-[8px] font-bold" style={{ color: b.letter === "O" ? "#080B0F" : "white" }}>{b.letter}</span>
              </div>
              <p className="text-[10px] text-cream/55 leading-relaxed">{b.text}</p>
            </div>
          ))}
          <p className="text-[10px] text-cream/25 mt-1">Also keeps your company policies up to date automatically.</p>
        </div>
      ),
    },
    {
      icon: Calculator,
      title: "People Cost Calculator",
      badge: null,
      desc: "See the true cost of your workforce — hiring costs, retention risk, salary sacrifice savings, and more. Powered by ONS data.",
      mini: (
        <div className="mt-5 space-y-2">
          {[
            "Cost to replace one employee: £8,500",
            "Turnover risk saving: £24,000/yr",
            "NI optimisation opportunity: £6,300/yr",
          ].map((line) => (
            <div key={line} className="flex items-center gap-2 text-[10px] text-cream/45">
              <span className="w-1.5 h-1.5 rounded-full bg-coral/60 flex-shrink-0" />
              {line}
            </div>
          ))}
          <a href="/intelligence"
            className="inline-flex items-center gap-1 text-[11px] text-coral hover:underline mt-1">
            Open the calculator →
          </a>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="py-28 md:py-36 px-4" style={{ backgroundColor: "#080B0F" }}>
      <div className="max-w-7xl mx-auto">
        <FadeSection>
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-cream mb-4" style={{ fontSize: "clamp(32px, 4vw, 52px)" }}>
              One platform. Total clarity.
            </h2>
            <p className="text-lg text-cream/45 max-w-lg mx-auto leading-relaxed">
              Payroll, benefits, benchmarking, and AI — all feeding one intelligent dashboard.
            </p>
          </div>
        </FadeSection>

        <div className="grid md:grid-cols-3 gap-5">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <FadeSection key={card.title} delay={i * 0.06}>
                <div className="rounded-2xl p-7 border border-white/[0.07] h-full hover:border-white/[0.12] transition-colors flex flex-col" style={{ backgroundColor: "#111418" }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5" style={{ backgroundColor: "rgba(255,77,61,0.12)" }}>
                    <Icon size={20} className="text-coral" />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-display font-bold text-cream text-lg">{card.title}</h3>
                    {card.badge}
                  </div>
                  <p className="text-sm text-cream/50 leading-relaxed">{card.desc}</p>
                  <div className="mt-auto">{card.mini}</div>
                </div>
              </FadeSection>
            );
          })}
        </div>

        <FadeSection delay={0.3}>
          <div className="mt-12 text-center">
            <button onClick={onCtaClick}
              className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-7 py-3.5 rounded-full text-sm hover:opacity-90 transition-opacity"
              style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.2)" }}>
              Get early access →
            </button>
          </div>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── ADA ──────────────────────────────────────────────────────────────────────

function AdaSection({ onCtaClick }: { onCtaClick: () => void }) {
  const messages = [
    { from: "user", text: "My employee keeps calling in sick on Mondays. What can I do?" },
    { from: "ada", text: "You can address this — but there's a right way. Start with an informal return-to-work conversation after each absence. After 4 separate absences in 12 months, the Bradford Factor kicks in and you can move to a formal process. Want me to walk you through what to say?" },
    { from: "user", text: "What's the Bradford Factor?" },
    { from: "ada", text: "Great question. It's a formula that heavily penalises frequent short absences over one long one — which is exactly why Monday patterns score high. A score above 450 in 52 weeks is typically grounds for formal review." },
  ];

  return (
    <section className="py-28 md:py-36 px-4" style={{ backgroundColor: "#111418" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
          <FadeSection>
            <div className="rounded-2xl overflow-hidden border border-white/[0.07]" style={{ backgroundColor: "#0D1117" }}>
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-white/[0.06]">
                <div className="w-8 h-8 rounded-full bg-coral flex items-center justify-center">
                  <span className="text-xs font-bold text-white">A</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-cream">Ada</p>
                  <p className="text-[10px] text-cream/35">Paply AI · always on</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 bg-green/10 border border-green/20 rounded-full px-2.5 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green" /><span className="text-[10px] text-green">Online</span>
                </div>
              </div>
              <div className="p-5 space-y-4 max-h-80 overflow-hidden">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                    {m.from === "ada" && (
                      <div className="w-6 h-6 rounded-full bg-coral flex-shrink-0 mt-1 mr-2.5 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-white">A</span>
                      </div>
                    )}
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed border border-white/[0.06] ${m.from === "user" ? "rounded-tr-sm text-cream/60" : "rounded-tl-sm text-cream/80"}`}
                      style={{ backgroundColor: m.from === "user" ? "#1A1F26" : "#161B22" }}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-5 pb-5">
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 border border-white/[0.06]" style={{ backgroundColor: "#161B22" }}>
                  <span className="text-sm text-cream/20 flex-1">Ask Ada anything...</span>
                  <div className="w-6 h-6 rounded-lg bg-coral/80 flex items-center justify-center">
                    <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3"><path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                </div>
                <p className="text-[10px] text-cream/20 text-center mt-3 italic">Ada has heard it all. Nothing is too embarrassing.</p>
              </div>
            </div>
          </FadeSection>

          <FadeSection delay={0.1}>
            <div>
              <div className="border-l-4 border-coral pl-4 mb-6">
                <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">Ada, AI agony aunt</p>
              </div>
              <h2 className="font-display font-bold text-cream mb-6 leading-tight" style={{ fontSize: "clamp(28px, 3.5vw, 44px)" }}>
                Your most knowledgeable friend — who happens to know everything about HMRC.
              </h2>
              <p className="text-base text-cream/50 leading-relaxed mb-8">
                Ada is Paply&apos;s AI agony aunt — warm, direct, and genuinely helpful. She gives you real answers to the questions you&apos;d otherwise Google at midnight.
              </p>
              <ul className="space-y-4 mb-10">
                {["Employment law questions answered instantly", "HMRC deadlines and compliance reminders", "Salary negotiation and benchmarking guidance", "Difficult people situations handled with care", "Available 24/7 — no waiting for your accountant"].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check size={14} className="text-coral flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-cream/60">{item}</span>
                  </li>
                ))}
              </ul>
              <button onClick={onCtaClick}
                className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-6 py-3 rounded-full text-sm hover:opacity-90 transition-opacity"
                style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.2)" }}>
                Get early access →
              </button>
            </div>
          </FadeSection>
        </div>
      </div>
    </section>
  );
}

// ─── OLIVE ────────────────────────────────────────────────────────────────────

function OliveSection() {
  const [selected, setSelected] = useState<string | null>(null);
  const moods = [
    { emoji: "😊", label: "Great" }, { emoji: "🙂", label: "Good" }, { emoji: "😐", label: "OK" },
    { emoji: "😔", label: "Not great" }, { emoji: "😞", label: "Struggling" },
  ];
  const handleSelect = useCallback((label: string) => setSelected(label), []);

  return (
    <section className="py-28 md:py-36 px-4 relative overflow-hidden" style={{ backgroundColor: "#080B0F" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 50% 40% at 50% 50%, rgba(0,226,122,0.03) 0%, transparent 70%)" }} />
      <div className="relative max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
          <FadeSection>
            <div>
              <div className="border-l-4 border-green pl-4 mb-6">
                <p className="text-xs font-mono font-semibold uppercase tracking-widest text-green/70">Olive, wellbeing companion</p>
              </div>
              <h2 className="font-display font-bold text-cream mb-6 leading-tight" style={{ fontSize: "clamp(28px, 3.5vw, 44px)" }}>
                Your team deserves someone to talk to.
              </h2>
              <p className="text-base text-cream/50 leading-relaxed mb-8">
                Olive is Paply&apos;s employee wellbeing companion. When someone on your team is struggling — with work, money, or just life — Olive listens. Then connects them to the right support.
              </p>
              <ul className="space-y-4">
                {["Completely private — you never see conversations", "Signposts to EAP, IFAs, and mental health services", "Mood tracking and wellbeing trend data for employers"].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Leaf size={14} className="text-green flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-cream/60">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeSection>

          <FadeSection delay={0.1}>
            <div className="flex justify-center">
              <div className="relative rounded-[40px] p-[3px] shadow-2xl" style={{ width: 280, background: "linear-gradient(145deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03))" }}>
                <div className="rounded-[38px] overflow-hidden border border-white/[0.04]" style={{ backgroundColor: "#0D1117" }}>
                  <div className="flex items-center justify-between px-6 pt-4 pb-2">
                    <span className="text-[10px] text-cream/30 font-medium">9:41</span>
                    <div className="w-16 h-4 rounded-full bg-black/60 border border-white/[0.06]" />
                    <div className="flex items-center gap-0.5 h-3">
                      {[2, 3, 4, 3].map((h, i) => (<div key={i} className="w-0.5 rounded-sm bg-cream/40" style={{ height: h * 3 }} />))}
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <div className="flex items-center gap-2.5 py-3 border-b border-white/[0.06] mb-4">
                      <div className="w-9 h-9 rounded-full bg-green flex items-center justify-center">
                        <span className="text-sm font-bold text-background">O</span>
                      </div>
                      <div><p className="text-xs font-semibold text-cream">Olive</p><p className="text-[9px] text-cream/30">Always here for you</p></div>
                    </div>
                    <div className="flex items-start gap-2 mb-4">
                      <div className="w-6 h-6 rounded-full bg-green flex-shrink-0 flex items-center justify-center">
                        <span className="text-[8px] font-bold text-background">O</span>
                      </div>
                      <div className="rounded-2xl rounded-tl-sm px-3 py-2.5 text-xs leading-relaxed text-cream/75" style={{ backgroundColor: "#161B22" }}>
                        Hi, I&apos;m Olive 🌿 How are you feeling today?
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-4 pl-8">
                      {moods.map((m) => (
                        <button key={m.label} onClick={() => handleSelect(m.label)}
                          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium transition-all"
                          style={{ backgroundColor: selected === m.label ? "rgba(255,77,61,0.2)" : "rgba(255,255,255,0.04)", border: `1px solid ${selected === m.label ? "rgba(255,77,61,0.4)" : "rgba(255,255,255,0.07)"}`, color: selected === m.label ? "#FF4D3D" : "rgba(244,243,239,0.5)" }}>
                          <span>{m.emoji}</span><span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                    {selected && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2">
                        <div className="w-6 h-6 rounded-full bg-green flex-shrink-0 flex items-center justify-center">
                          <span className="text-[8px] font-bold text-background">O</span>
                        </div>
                        <div className="rounded-2xl rounded-tl-sm px-3 py-2.5 text-xs leading-relaxed text-cream/75" style={{ backgroundColor: "#161B22" }}>
                          I&apos;m sorry. Do you want to tell me what&apos;s been going on? I&apos;m here and I&apos;ve got time.
                        </div>
                      </motion.div>
                    )}
                    <div className="mt-4 flex items-center gap-2 rounded-full px-4 py-2.5 border border-white/[0.06]" style={{ backgroundColor: "#161B22" }}>
                      <span className="text-[10px] text-cream/20 flex-1">Message Olive...</span>
                      <div className="w-5 h-5 rounded-full bg-green/80 flex items-center justify-center">
                        <svg viewBox="0 0 12 12" fill="none" className="w-2.5 h-2.5"><path d="M2 6h8M6 2l4 4-4 4" stroke="#080B0F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </FadeSection>
        </div>
      </div>
    </section>
  );
}

// ─── THE NUMBER ───────────────────────────────────────────────────────────────

function TheNumberSection({ onCtaClick }: { onCtaClick: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const count = useCountUp(8000, inView, 2500);

  const stats = [
    { value: "20 min", label: "Average payroll run time" },
    { value: "£680", label: "Average monthly NI saving" },
    { value: "72/100", label: "UK SME average happiness score — where does your team sit?" },
    { value: "£8,500", label: "Average cost to replace one employee — are you tracking retention risk?" },
  ];

  return (
    <section className="py-28 md:py-36 px-4 text-center relative overflow-hidden" style={{ backgroundColor: "#080B0F" }}>
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundRepeat: "repeat", backgroundSize: "200px" }} />
      <div className="relative max-w-4xl mx-auto">
        <div ref={ref}>
          <FadeSection>
            <div className="font-display font-bold leading-none mb-6" style={{ fontSize: "clamp(90px, 15vw, 150px)", color: "#FF4D3D" }}>
              £{count.toLocaleString("en-GB")}
            </div>
            <p className="text-xl text-cream/45 mb-16 max-w-md mx-auto">
              Average annual saving for a 20-person business using Paply.
            </p>
          </FadeSection>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5 mb-14">
          {stats.map((s, i) => (
            <FadeSection key={s.value} delay={i * 0.1}>
              <div className="rounded-2xl p-6 border border-white/[0.07] text-left" style={{ backgroundColor: "#111418" }}>
                <p className="font-display font-bold text-cream text-3xl mb-2">{s.value}</p>
                <p className="text-sm text-cream/40 leading-relaxed">{s.label}</p>
              </div>
            </FadeSection>
          ))}
        </div>

        <FadeSection delay={0.3}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={onCtaClick}
              className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-8 py-4 rounded-full text-base hover:opacity-90 transition-opacity"
              style={{ boxShadow: "0 8px 32px rgba(255,77,61,0.22)" }}>
              Get early access →
            </button>
            <a href="/intelligence"
              className="text-sm text-coral/80 hover:text-coral transition-colors underline underline-offset-4">
              Explore the full People Cost Calculator →
            </a>
          </div>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── PRICING ──────────────────────────────────────────────────────────────────

function PricingSection({ onCtaClick }: { onCtaClick: () => void }) {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: "Starter", monthlyAnnual: 99, monthlyMonthly: 119, limit: "Up to 15 employees", popular: false,
      features: ["Payroll & HMRC compliance", "CFO dashboard", "Employee portal", "Holiday & absence", "Ada AI assistant", "Email support"],
    },
    {
      name: "Growth", monthlyAnnual: 199, monthlyMonthly: 239, limit: "Up to 50 employees", popular: true,
      features: ["Everything in Starter", "Benefits marketplace", "Salary sacrifice & NI savings", "Salary benchmarking", "Happiness surveys", "Earned wage access", "Priority support"],
    },
    {
      name: "Scale", monthlyAnnual: 349, monthlyMonthly: 419, limit: "Up to 250 employees", popular: false,
      features: ["Everything in Growth", "Advanced analytics", "Custom rewards", "Dedicated account manager", "SLA guarantee", "White-label employee portal"],
    },
  ];

  return (
    <section id="pricing" className="py-28 md:py-36 px-4" style={{ backgroundColor: "#111418" }}>
      <div className="max-w-7xl mx-auto">
        <FadeSection>
          <div className="text-center mb-14">
            <h2 className="font-display font-bold text-cream mb-4" style={{ fontSize: "clamp(32px, 4vw, 52px)" }}>
              Simple pricing. No surprises.
            </h2>
            <p className="text-lg text-cream/45 mb-8">One flat fee. Everything included. No per-employee charges that punish growth.</p>
            <div className="inline-flex items-center gap-3 border border-white/[0.07] rounded-full p-1">
              {[{ label: "Annual", val: true }, { label: "Monthly", val: false }].map(({ label, val }) => (
                <button key={label} onClick={() => setAnnual(val)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${annual === val ? "bg-coral text-white shadow-sm" : "text-cream/50 hover:text-cream"}`}>
                  {label}
                </button>
              ))}
              {annual && <span className="mr-2 text-xs font-semibold text-coral bg-coral/10 border border-coral/20 px-2.5 py-1 rounded-full">Save 17%</span>}
            </div>
          </div>
        </FadeSection>

        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <FadeSection key={plan.name} delay={i * 0.08}>
              <div className={`relative rounded-2xl p-7 h-full flex flex-col border transition-all ${plan.popular ? "border-coral/30" : "border-white/[0.07] hover:border-white/[0.12]"}`}
                style={{ backgroundColor: plan.popular ? "#161020" : "#0D1117", boxShadow: plan.popular ? "0 0 40px rgba(255,77,61,0.08), 0 1px 0 rgba(255,77,61,0.2) inset" : undefined }}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-coral text-white text-[11px] font-bold px-3 py-1 rounded-full">Most popular</span>
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-display font-bold text-cream text-lg mb-1">{plan.name}</h3>
                  <p className="text-xs text-cream/35 mb-5">{plan.limit}</p>
                  <div className="flex items-end gap-1">
                    <motion.span key={`${plan.name}-${annual}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                      className="font-display font-bold text-cream text-4xl">
                      £{annual ? plan.monthlyAnnual : plan.monthlyMonthly}
                    </motion.span>
                    <span className="text-cream/35 text-sm mb-1.5">/mo</span>
                  </div>
                  {annual && <p className="text-[11px] text-cream/25 mt-1">billed annually · £{plan.monthlyAnnual * 12}/yr</p>}
                </div>
                <ul className="space-y-3 flex-1 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check size={14} className={`flex-shrink-0 mt-0.5 ${plan.popular ? "text-coral" : "text-green"}`} />
                      <span className="text-sm text-cream/60">{f}</span>
                    </li>
                  ))}
                </ul>
                <button onClick={onCtaClick}
                  className={`block w-full text-center font-semibold py-3 rounded-full text-sm transition-opacity hover:opacity-90 ${plan.popular ? "bg-coral text-white" : "border border-white/[0.12] text-cream/70 hover:text-cream hover:border-white/25"}`}
                  style={plan.popular ? { boxShadow: "0 4px 16px rgba(255,77,61,0.2)" } : undefined}>
                  Get early access
                </button>
              </div>
            </FadeSection>
          ))}
        </div>

        <FadeSection delay={0.3}>
          <p className="text-center text-sm text-cream/30 mt-8">No credit card required. Cancel anytime.</p>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FOR ACCOUNTANTS ──────────────────────────────────────────────────────────

function AccountantsSection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section id="accountants" className="py-28 md:py-36 px-4" style={{ backgroundColor: "#080B0F" }}>
      <div className="max-w-7xl mx-auto">
        <FadeSection>
          <div className="rounded-2xl p-8 md:p-12 border border-white/[0.07] overflow-hidden relative" style={{ backgroundColor: "#111418", borderLeft: "3px solid #FF4D3D" }}>
            <div className="absolute top-0 left-0 w-64 h-64 pointer-events-none" style={{ background: "radial-gradient(ellipse at 0% 0%, rgba(255,77,61,0.06) 0%, transparent 70%)" }} />
            <div className="relative grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-xs font-medium text-coral/70 uppercase tracking-widest mb-4">Partner Programme</p>
                <h2 className="font-display font-bold text-cream mb-5 leading-tight" style={{ fontSize: "clamp(26px, 3vw, 40px)" }}>
                  Built to be recommended by your accountant.
                </h2>
                <p className="text-base text-cream/50 leading-relaxed mb-8">
                  Paply has a dedicated accountant partner portal. Refer your clients, earn 15% lifetime revenue share, and give them a platform that answers the questions they keep calling you about.
                </p>
                <Link href="/accountants"
                  className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-6 py-3 rounded-full text-sm hover:opacity-90 transition-opacity"
                  style={{ boxShadow: "0 6px 20px rgba(255,77,61,0.22)" }}>
                  Become a partner →
                </Link>
              </div>
              <div className="space-y-4">
                {[
                  { icon: "💰", text: "15% lifetime revenue share on every client you refer" },
                  { icon: "📊", text: "One dashboard — full visibility across all your clients" },
                  { icon: "🔔", text: "HMRC compliance alerts before deadlines, not after" },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-4 rounded-xl p-4 border border-white/[0.06]" style={{ backgroundColor: "#0D1117" }}>
                    <span className="text-2xl flex-shrink-0">{item.icon}</span>
                    <p className="text-sm text-cream/60 leading-relaxed pt-0.5">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FINAL CTA ────────────────────────────────────────────────────────────────

// ─── BOOK A DEMO ──────────────────────────────────────────────────────────────

function BookDemoSection() {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const bullets = [
    "Free — no commitment needed",
    "I'll prep your people cost snapshot before we meet",
    "You'll leave knowing your real total people cost",
  ];

  return (
    <section
      id="book-demo"
      className="py-28 px-4"
      style={{ backgroundColor: "#081B50" }}
    >
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left: text */}
        <div>
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ fontFamily: "var(--font-mono, 'DM Mono', monospace)", color: "#FF4D3D" }}
          >
            Book a demo
          </p>
          <h2
            className="font-display font-bold text-cream leading-tight mb-5"
            style={{ fontSize: "clamp(32px, 4vw, 52px)" }}
          >
            See Paply in 20 minutes.
          </h2>
          <p className="text-cream/55 text-base leading-relaxed mb-8 max-w-md">
            Pick a time and I&apos;ll show you exactly what Paply can do for your business — your real numbers, your industry benchmarks, and where your biggest savings opportunities are.
          </p>
          <ul className="space-y-3 mb-8">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <span
                  className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5"
                  style={{ backgroundColor: "rgba(0,226,122,0.15)" }}
                >
                  <Check className="w-3 h-3 text-green" />
                </span>
                <span className="text-cream/70 text-sm">{b}</span>
              </li>
            ))}
          </ul>
          <p className="text-cream/30 text-xs">
            Jack Dewhurst · Founder, Paply · jack@paply.io
          </p>
        </div>

        {/* Right: Calendly embed */}
        <div
          style={{
            borderRadius: "16px",
            overflow: "hidden",
            minWidth: "320px",
            height: "650px",
            background: "transparent",
          }}
        >
          <div
            className="calendly-inline-widget"
            data-url="https://calendly.com/jack-paply/paply-demo?hide_event_type_details=1&hide_gdpr_banner=1&background_color=111418&text_color=F4F3EF&primary_color=FF4D3D"
            style={{ minWidth: "320px", height: "650px" }}
          />
        </div>
      </div>
    </section>
  );
}

function FinalCTASection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section className="min-h-screen flex items-center justify-center py-28 px-4 relative overflow-hidden" style={{ backgroundColor: "#080B0F" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255,77,61,0.07) 0%, transparent 70%)" }} />
      <div className="relative max-w-3xl mx-auto text-center">
        <FadeSection>
          <h2 className="font-display font-bold leading-tight mb-8" style={{ fontSize: "clamp(52px, 8vw, 100px)" }}>
            <span className="text-cream">Stop guessing.</span><br />
            <span className="text-cream">Start </span><span className="text-coral">knowing.</span>
          </h2>
          <p className="text-lg text-cream/45 mb-10 max-w-md mx-auto leading-relaxed">
            Join the founders who finally know what their people cost.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <button onClick={onCtaClick}
              className="w-full sm:w-auto text-center font-semibold bg-coral text-white px-8 py-4 rounded-full text-base hover:opacity-90 transition-opacity"
              style={{ boxShadow: "0 8px 40px rgba(255,77,61,0.25)" }}>
              Get early access
            </button>
            <a href="#book-demo"
              className="w-full sm:w-auto text-center border border-white/[0.12] text-cream/60 px-8 py-4 rounded-full text-base hover:border-white/25 hover:text-cream transition-all">
              Book a demo
            </a>
          </div>
          <p className="text-sm text-cream/25">HMRC compliant · Flat fee · Cancel anytime</p>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function FooterSection() {
  const columns = [
    { label: "Product",  links: ["Dashboard", "Payroll", "Benefits", "Benchmarking", "Ada", "Olive"],        hrefs: ["#", "#", "#", "#", "#", "#"] },
    { label: "Company",  links: ["About", "Pricing", "For Accountants", "Blog", "Careers"],                  hrefs: ["/about", "#pricing", "/accountants", "/blog", "#"] },
    { label: "Legal",    links: ["Privacy", "Terms", "GDPR", "Security"],                                     hrefs: ["/privacy", "#", "#", "#"] },
  ];
  return (
    <footer className="border-t border-white/[0.06] py-16 px-4" style={{ backgroundColor: "#080B0F" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <PaplyLogo size={8} />
              <span className="font-display font-bold text-sm text-cream">Paply</span>
            </Link>
            <p className="text-xs text-cream/30 leading-relaxed mb-5 max-w-[180px]">The financial OS for your people.</p>
            <div className="flex items-center gap-3">
              {[
                { label: "LinkedIn", path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
                { label: "Twitter / X", path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" },
              ].map((s) => (
                <a key={s.label} href="#" aria-label={s.label} className="w-8 h-8 rounded-lg border border-white/[0.07] flex items-center justify-center text-cream/30 hover:text-cream hover:border-white/20 transition-colors">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5"><path d={s.path} /></svg>
                </a>
              ))}
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.label}>
              <p className="text-xs font-semibold text-cream/40 uppercase tracking-widest mb-4">{col.label}</p>
              <ul className="space-y-2.5">
                {col.links.map((link, i) => (
                  <li key={link}><Link href={col.hrefs[i]} className="text-sm text-cream/40 hover:text-cream/70 transition-colors">{link}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.06] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-cream/25">© 2026 Paply Ltd · Registered in England &amp; Wales · Made with ☕ in Lisbon</p>
          <div className="flex items-center gap-1.5 rounded-full px-3 py-1.5 border border-green/15" style={{ backgroundColor: "rgba(0,226,122,0.05)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green" />
            <span className="text-[10px] text-green/80">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── INLINE CALCULATOR SECTION ────────────────────────────────────────────────

const CALC_INPUT_CLS = "w-full bg-background border border-white/[0.10] rounded-xl px-4 py-3 text-sm text-cream placeholder-cream/25 focus:outline-none focus:border-coral/50 focus:ring-1 focus:ring-coral/30 transition-colors appearance-none";

function CalcSection({ onCtaClick }: { onCtaClick: (prefill: CalcPrefill) => void }) {
  const [industry, setIndustry] = useState("professional");
  const [headcount, setHeadcount] = useState(20);
  const [avgSalary, setAvgSalary] = useState(35000);
  const [region, setRegion] = useState("london");

  const calc = useMemo<CalcResult>(
    () => calcPeopleCost({ industry, region, headcount, avgSalary } as CalcInputs),
    [industry, region, headcount, avgSalary]
  );

  const industryLabel = INDUSTRIES.find((i) => i.value === industry)?.label ?? "";

  const cards = [
    { label: "Total people cost", value: fmtGBP(calc.totalPeopleCost), sub: "salary + NI + pension", coral: true },
    { label: "Annual turnover cost", value: fmtGBP(calc.turnoverCost), sub: `${calc.leavers.toFixed(1)} leavers/yr at industry rate`, coral: true },
    { label: "NI savings opportunity", value: fmtGBP(calc.niSavingOpportunity), sub: "Via salary sacrifice (30% participation)", green: true },
    { label: "Cost to replace one", value: fmtGBP(calc.costToReplaceOne), sub: "If they left tomorrow", amber: true },
  ];

  return (
    <FadeSection>
      <section id="calculator" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-cream mb-3">
            See what your people actually cost.
          </h2>
          <p className="text-cream/55 text-base max-w-xl mx-auto">
            Put in your numbers. See your real cost picture — free, instant, no login required.
          </p>
        </div>

        {/* Glowing wrapper */}
        <div className="relative rounded-2xl p-px" style={{ background: "linear-gradient(135deg, rgba(255,77,61,0.3) 0%, rgba(255,77,61,0.05) 50%, rgba(255,77,61,0.15) 100%)" }}>
          <div className="rounded-2xl p-6 sm:p-8 space-y-6" style={{ backgroundColor: "#111418" }}>
            {/* Subtle glow */}
            <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{ boxShadow: "0 0 80px rgba(255,77,61,0.08)" }} />

            {/* Inputs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-cream/40 mb-1.5 font-medium">Industry</label>
                <div className="relative">
                  <select value={industry} onChange={(e) => setIndustry(e.target.value)} className={CALC_INPUT_CLS}>
                    {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-cream/30">
                    <svg width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs text-cream/40 mb-1.5 font-medium">Headcount</label>
                <input type="number" min={1} value={headcount} onChange={(e) => setHeadcount(parseInt(e.target.value) || 1)} className={CALC_INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs text-cream/40 mb-1.5 font-medium">Avg salary £</label>
                <input type="number" step={1000} value={avgSalary} onChange={(e) => setAvgSalary(parseFloat(e.target.value) || 0)} className={CALC_INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs text-cream/40 mb-1.5 font-medium">Region</label>
                <div className="relative">
                  <select value={region} onChange={(e) => setRegion(e.target.value)} className={CALC_INPUT_CLS}>
                    {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-cream/30">
                    <svg width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Result cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {cards.map((card) => (
                <div key={card.label} className="rounded-xl border border-white/[0.06] p-4" style={{ backgroundColor: "#080B0F" }}>
                  <p className="text-[10px] text-cream/40 uppercase tracking-wider mb-2">{card.label}</p>
                  <p className={`text-xl font-bold font-display ${card.coral ? "text-coral" : card.green ? "text-green" : "text-amber-400"}`}>
                    {card.value}
                  </p>
                  <p className="text-[11px] text-cream/30 mt-1 leading-tight">{card.sub}</p>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <button
                onClick={() => onCtaClick({ industryLabel: industryLabel, industryValue: industry, region, headcountNum: headcount, avgSalary, calcResult: calc })}
                className="w-full sm:w-auto bg-coral text-white font-semibold px-7 py-3.5 rounded-xl text-sm hover:opacity-90 transition-opacity"
                style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.28)" }}
              >
                Get your full people cost report — free
              </button>
              <Link href="/login" className="text-sm text-cream/35 hover:text-cream/60 transition-colors text-center">
                Already a Paply customer? Sign in to track your improvement over time →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </FadeSection>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPrefill, setModalPrefill] = useState<CalcPrefill | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openModal = useCallback((prefill?: CalcPrefill) => {
    setModalPrefill(prefill ?? null);
    setModalOpen(true);
  }, []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const handleSuccess = useCallback((msg: string) => {
    setModalOpen(false);
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  }, []);

  return (
    <div className="font-sans" style={{ backgroundColor: "#080B0F" }}>
      <NavBar onCtaClick={() => openModal()} />
      <HeroSection onCtaClick={() => openModal()} />
      <SocialProofBar />
      <ProblemSection />
      <FeaturesSection onCtaClick={() => openModal()} />
      <AdaSection onCtaClick={() => openModal()} />
      <OliveSection />
      <CalcSection onCtaClick={openModal} />
      <TheNumberSection onCtaClick={() => openModal()} />
      <PricingSection onCtaClick={() => openModal()} />
      <BookDemoSection />
      <AccountantsSection onCtaClick={() => openModal()} />
      <FinalCTASection onCtaClick={() => openModal()} />
      <FooterSection />

      <EarlyAccessModal open={modalOpen} onClose={closeModal} onSuccess={handleSuccess} prefill={modalPrefill ?? undefined} />

      <AnimatePresence>
        {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
