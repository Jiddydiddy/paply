"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  BarChart3, Scale, ShieldCheck, MessageCircle, Tag, Calculator,
  Menu, X, Check, Leaf, Briefcase, ShoppingBag, Users, Code2, HardHat,
  Stethoscope, GraduationCap, Truck, Sparkles, UtensilsCrossed, Palette,
  ArrowRight, ChevronDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { calcPeopleCost, fmtGBP, INDUSTRIES, REGIONS, type CalcResult, type CalcInputs } from "@/lib/peopleCostCalc";
import SmoothScroll from "@/components/SmoothScroll";
import { useRevealAll } from "@/hooks/useReveal";

// ─── Types ───────────────────────────────────────────────────────────────────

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

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

function useInViewOnce(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

// ─── LOGO ────────────────────────────────────────────────────────────────────

function PaplyLogo({ size = 8 }: { size?: number }) {
  const px = size * 4;
  const fontSize = Math.round(px * 0.46);
  return (
    <div
      className="bg-coral flex-shrink-0 flex items-center justify-center"
      style={{ width: px, height: px, borderRadius: Math.round(px * 0.26), fontSize, fontWeight: 800, color: "white", fontFamily: "'Syne', sans-serif", letterSpacing: "-0.01em" }}
    >
      P.
    </div>
  );
}

// ─── EARLY ACCESS MODAL ──────────────────────────────────────────────────────

const BLANK_FORM: LeadForm = { email: "", phone: "", companyName: "", headcount: "", role: "", industry: "" };
const INPUT_CLS = "w-full bg-background border border-white/[0.10] rounded-xl px-4 py-3 text-sm text-cream placeholder-cream/25 focus:outline-none focus:border-coral/50 focus:ring-1 focus:ring-coral/30 transition-colors";
const SELECT_CLS = "w-full bg-background border border-white/[0.10] rounded-xl px-4 py-3 text-sm text-cream focus:outline-none focus:border-coral/50 focus:ring-1 focus:ring-coral/30 transition-colors appearance-none cursor-pointer";

function EarlyAccessModal({ open, onClose, onSuccess, prefill }: { open: boolean; onClose: () => void; onSuccess: (msg: string) => void; prefill?: CalcPrefill }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<LeadForm>(BLANK_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { if (open) { setStep(1); setForm({ ...BLANK_FORM, industry: prefill?.industryLabel ?? "" }); setErrors({}); } }, [open, prefill?.industryLabel]);
  useEffect(() => { if (open) document.body.style.overflow = "hidden"; else document.body.style.overflow = ""; return () => { document.body.style.overflow = ""; }; }, [open]);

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
        email: form.email, phone: form.phone, company_name: form.companyName,
        headcount: form.headcount, role: form.role, industry: form.industry, source: "landing_page",
        calc_headcount: prefill?.headcountNum ?? null, calc_avg_salary: prefill?.avgSalary ?? null,
        calc_industry: prefill?.industryValue ?? null, calc_region: prefill?.region ?? null,
        calc_total_cost: prefill?.calcResult?.totalPeopleCost ?? null, calc_turnover_cost: prefill?.calcResult?.turnoverCost ?? null,
        calc_ni_saving: prefill?.calcResult?.niSavingOpportunity ?? null,
      });
      fetch("/api/leads/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.email, company_name: form.companyName, headcount: form.headcount, role: form.role, industry: form.industry, phone: form.phone }) }).catch(() => {});
    } catch { /* continue */ }
    setSubmitting(false);
    setStep(2);
  }

  function set(field: keyof LeadForm) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
    };
  }

  const selectArrow = <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-cream/30"><svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></div>;

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(8,11,15,0.85)", backdropFilter: "blur(12px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/[0.08] shadow-2xl" style={{ backgroundColor: "#111418", borderTop: "2px solid #FF4D3D" }}>
            <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-cream/40 hover:text-cream hover:bg-white/[0.06] z-10" aria-label="Close"><X size={16} /></button>
            <div className="p-7">
              <div className="flex items-center gap-3 mb-7">
                {[1, 2].map((s) => (
                  <div key={s} className="flex items-center gap-3">
                    {s > 1 && <div className="h-px w-8 bg-white/[0.08]" />}
                    <div className={`flex items-center gap-2 ${s === step ? "opacity-100" : s < step ? "opacity-70" : "opacity-30"}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${s < step ? "bg-green text-background" : s === step ? "bg-coral text-white" : "border border-white/20 text-cream/40"}`}>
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
                    <div><input type="email" placeholder="you@company.com" value={form.email} onChange={set("email")} className={INPUT_CLS} />{errors.email && <p className="text-xs text-coral mt-1">{errors.email}</p>}</div>
                    <div><input type="tel" placeholder="+44 7700 900000" value={form.phone} onChange={set("phone")} className={INPUT_CLS} />{errors.phone && <p className="text-xs text-coral mt-1">{errors.phone}</p>}</div>
                    <div><input type="text" placeholder="Your company name" value={form.companyName} onChange={set("companyName")} className={INPUT_CLS} />{errors.companyName && <p className="text-xs text-coral mt-1">{errors.companyName}</p>}</div>
                    <div><div className="relative"><select value={form.headcount} onChange={set("headcount")} className={SELECT_CLS}><option value="">Headcount</option>{["1-5 employees", "6-15 employees", "16-50 employees", "51-100 employees", "101-250 employees", "250+ employees"].map((o) => <option key={o} value={o}>{o}</option>)}</select>{selectArrow}</div>{errors.headcount && <p className="text-xs text-coral mt-1">{errors.headcount}</p>}</div>
                    <div><div className="relative"><select value={form.role} onChange={set("role")} className={SELECT_CLS}><option value="">Your role</option>{["Co-Founder", "CEO / MD", "Operations Manager", "HR Manager", "Finance Manager", "Employee"].map((o) => <option key={o} value={o}>{o}</option>)}</select>{selectArrow}</div>{errors.role && <p className="text-xs text-coral mt-1">{errors.role}</p>}</div>
                    <div><div className="relative"><select value={form.industry} onChange={set("industry")} className={SELECT_CLS}><option value="">Your industry</option>{["Professional Services", "Hospitality & Food", "Tech & Software", "Construction", "Retail", "Healthcare", "Education", "Logistics & Transport", "Hair, Beauty & Fitness", "Recruitment", "Accountancy", "Creative & Media"].map((o) => <option key={o} value={o}>{o}</option>)}</select>{selectArrow}</div>{errors.industry && <p className="text-xs text-coral mt-1">{errors.industry}</p>}</div>
                  </div>
                  <button onClick={handleStep1} disabled={submitting} className="mt-6 w-full bg-coral text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-coral-hover disabled:opacity-50" style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.22)" }}>
                    {submitting ? "Saving..." : "Continue"}
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="font-display font-bold text-cream text-2xl mb-2">Book your 20-minute demo</h2>
                  <p className="text-sm text-cream/45 mb-5 leading-relaxed">We&apos;ll show you exactly what Paply can do for <span className="text-cream/70">{form.companyName}</span>.</p>
                  <div className="rounded-xl overflow-hidden border border-white/[0.07]" style={{ minHeight: 580 }}>
                    <iframe src="https://calendly.com/jack-paply/paply-demo?embed_type=Inline&hide_gdpr_banner=1&background_color=111418&text_color=F4F3EF&primary_color=FF4D3D" width="100%" height="580" frameBorder="0" title="Book a Paply demo" className="block" />
                  </div>
                  <p className="text-xs text-cream/25 text-center mt-3">Prefer email? We&apos;ll be in touch at <span className="text-cream/40">{form.email}</span> within 24 hours.</p>
                  <button onClick={() => { if (prefill?.calcResult) setStep(3); else onSuccess("You're on the list. See you soon."); }}
                    className="mt-4 w-full border border-white/[0.10] text-cream/70 font-medium py-3 rounded-xl text-sm hover:border-white/20 hover:text-cream">
                    Done — I&apos;ve booked my demo
                  </button>
                </>
              )}

              {step === 3 && prefill?.calcResult && (
                <>
                  <h2 className="font-display font-bold text-cream text-2xl mb-1">You&apos;re all set</h2>
                  <p className="text-sm text-cream/45 mb-6">Here&apos;s your cost snapshot:</p>
                  <div className="grid grid-cols-1 gap-3 mb-6">
                    {[
                      { label: "Total people cost", value: fmtGBP(prefill.calcResult.totalPeopleCost), sub: "salary + NI + pension" },
                      { label: "Annual turnover risk", value: fmtGBP(prefill.calcResult.turnoverCost), sub: "estimated replacement cost" },
                      { label: "NI savings opportunity", value: fmtGBP(prefill.calcResult.niSavingOpportunity), sub: "via salary sacrifice", green: true },
                    ].map((card) => (
                      <div key={card.label} className="flex items-center justify-between rounded-xl border border-white/[0.07] px-4 py-3" style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
                        <div><p className="text-xs text-cream/40 uppercase tracking-wider">{card.label}</p><p className="text-xs text-cream/40 mt-0.5">{card.sub}</p></div>
                        <p className={`text-xl font-bold font-display ${card.green ? "text-green" : "text-coral"}`}>{card.value}</p>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => onSuccess("Demo booked. We'll see you soon!")} className="w-full bg-coral text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-coral-hover">Close</button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── TOAST ───────────────────────────────────────────────────────────────────

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => { const t = setTimeout(onDismiss, 5000); return () => clearTimeout(t); }, [onDismiss]);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
      className="fixed bottom-6 right-6 z-[90] flex items-center gap-3 rounded-2xl border border-white/[0.08] px-5 py-3.5 shadow-2xl" style={{ backgroundColor: "#111418" }}>
      <div className="w-8 h-8 rounded-full bg-green/15 border border-green/25 flex items-center justify-center flex-shrink-0"><Check size={14} className="text-green" /></div>
      <p className="text-sm text-cream">{message}</p>
      <button onClick={onDismiss} className="ml-2 text-cream/30 hover:text-cream/60"><X size={14} /></button>
    </motion.div>
  );
}

// ─── NAV ─────────────────────────────────────────────────────────────────────

function NavBar({ onCtaClick }: { onCtaClick: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-600 ease-out-expo ${scrolled ? "py-3" : "py-6"}`}
        style={{ backgroundColor: scrolled ? "rgba(8,11,15,0.95)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <PaplyLogo size={8} />
              <span className="font-display font-bold text-base text-cream">Paply</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {[
                { label: "Product", href: "#features" },
                { label: "Pricing", href: "#pricing" },
                { label: "Calculator", href: "/intelligence" },
                { label: "About", href: "/about" },
              ].map((l) => (
                <Link key={l.label} href={l.href} className="text-sm text-cream/50 hover:text-cream px-4 py-2 rounded-full hover:bg-white/[0.04]">{l.label}</Link>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Link href="/login" className="text-sm text-cream/60 hover:text-cream px-4 py-2">Sign in</Link>
              <button onClick={onCtaClick} className="text-sm font-semibold bg-coral text-white px-6 py-2.5 rounded-full hover:bg-coral-hover" style={{ boxShadow: "0 4px 16px rgba(255,77,61,0.25)" }}>
                Get early access
              </button>
            </div>

            <button className="md:hidden p-2 text-cream/60 hover:text-cream" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle menu">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/60" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 w-[300px] z-50 border-l border-white/[0.06] p-8 flex flex-col" style={{ backgroundColor: "#0D1117" }}>
              <button className="self-end mb-8 text-cream/40 hover:text-cream" onClick={() => setMobileOpen(false)}><X size={20} /></button>
              <div className="flex flex-col gap-1 flex-1">
                {[{ label: "Product", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Calculator", href: "/intelligence" }, { label: "About", href: "/about" }, { label: "Blog", href: "/blog" }, { label: "Partners", href: "/accountants" }].map((l) => (
                  <Link key={l.label} href={l.href} className="text-lg text-cream/70 hover:text-cream py-3 border-b border-white/[0.04]" onClick={() => setMobileOpen(false)}>{l.label}</Link>
                ))}
              </div>
              <div className="space-y-3 pt-6 border-t border-white/[0.06]">
                <Link href="/login" className="block text-center py-3 text-cream/70 border border-white/10 rounded-xl">Sign in</Link>
                <button onClick={() => { setMobileOpen(false); onCtaClick(); }} className="block w-full text-center py-3 font-semibold bg-coral text-white rounded-xl">Get early access</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── HERO DASHBOARD ──────────────────────────────────────────────────────────

const COST_DATA = [14200, 14800, 15100, 15600, 16200, 16800, 17200, 17600, 18000, 18200, 18350, 18420];
const BENEFITS_DATA = [3200, 3400, 3600, 3800, 4000, 4200, 4400, 4600, 4800, 5000, 5100, 5200];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BENCH_ROWS = [
  { dept: "Engineering", salary: "£52,000", pct: "-10%", col: "coral" },
  { dept: "Marketing", salary: "£38,000", pct: "+2%", col: "green" },
  { dept: "Sales", salary: "£35,000", pct: "-17%", col: "coral" },
  { dept: "Operations", salary: "£32,000", pct: "+5%", col: "green" },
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
        </div>
      </div>
      <div className="grid grid-cols-4 gap-0 border-b border-white/[0.06]">
        {[
          { label: "People cost", value: "£18,420", sub: "↑ 3.4% vs last month", col: "#FF4D3D" },
          { label: "Headcount", value: "20", sub: "2 contractors", col: "#F4F3EF" },
          { label: "Next payroll", value: "4 days", sub: "28 May 2026", col: "#F4F3EF" },
          { label: "Benefits", value: "6", sub: "£4,280 savings/yr", col: "#00E27A" },
        ].map((card, i) => (
          <div key={i} className={`px-4 py-4 ${i < 3 ? "border-r border-white/[0.06]" : ""}`}>
            <p className="text-[10px] text-cream/40 mb-1.5 font-medium uppercase tracking-wider">{card.label}</p>
            <p className="text-lg font-bold font-display" style={{ color: card.col }}>{card.value}</p>
            <p className="text-[10px] mt-0.5 text-cream/35">{card.sub}</p>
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
              <linearGradient id="coralG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF4D3D" stopOpacity="0.18" /><stop offset="100%" stopColor="#FF4D3D" stopOpacity="0" /></linearGradient>
              <linearGradient id="greenG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00E27A" stopOpacity="0.15" /><stop offset="100%" stopColor="#00E27A" stopOpacity="0" /></linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} y1={H * f} x2={W} y2={H * f} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />)}
            <path d={costArea} fill="url(#coralG)" /><path d={benefitsArea} fill="url(#greenG)" />
            <path d={costPath} fill="none" stroke="#FF4D3D" strokeWidth={2} strokeLinejoin="round" />
            <path d={benefitsPath} fill="none" stroke="#00E27A" strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          <div className="flex justify-between mt-1 px-2.5">{MONTHS.filter((_, i) => i % 2 === 0).map((m) => <span key={m} className="text-[8px] text-cream/25">{m}</span>)}</div>
        </div>
        <div className="col-span-2 p-4">
          <p className="text-[11px] font-semibold text-cream/80 mb-3">Salary benchmarking</p>
          <div className="space-y-2.5">
            {BENCH_ROWS.map((row) => (
              <div key={row.dept} className="flex items-center justify-between">
                <div><p className="text-[10px] font-medium text-cream/80">{row.dept}</p><p className="text-[9px] font-mono text-cream/35">{row.salary}</p></div>
                <div className="text-[9px] font-semibold px-2 py-0.5 rounded-full" style={{ color: row.col === "coral" ? "#FF4D3D" : "#00E27A", backgroundColor: row.col === "coral" ? "rgba(255,77,61,0.12)" : "rgba(0,226,122,0.10)" }}>{row.pct}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── HERO ────────────────────────────────────────────────────────────────────

function HeroSection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section className="relative min-h-screen flex flex-col justify-end pb-16 md:pb-24 px-6 lg:px-8 overflow-hidden">
      {/* Fog/glow background layers */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 50% at 50% -5%, rgba(255,77,61,0.08) 0%, transparent 60%)" }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 40% at 20% 80%, rgba(255,77,61,0.04) 0%, transparent 50%)" }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 50% 50% at 80% 60%, rgba(0,226,122,0.03) 0%, transparent 50%)" }} />

      <div className="relative z-10 max-w-7xl mx-auto w-full pt-32 md:pt-40">
        <div className="reveal mb-4">
          <span className="inline-flex items-center gap-2 text-label uppercase font-semibold text-coral tracking-widest">
            <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
            Founding 100 — 40% off for life
          </span>
        </div>

        <h1 className="reveal reveal-delay-1 text-display-xl font-display font-bold mb-6">
          <span className="text-cream">Finally know what</span><br />
          <span className="gradient-text">your people cost.</span>
        </h1>

        <div className="reveal reveal-delay-2 max-w-xl mb-10">
          <p className="text-body-lg font-serif italic text-cream/55 leading-relaxed">
            One platform. Every tool. A tenth of the price.
          </p>
          <p className="text-body-md text-cream/40 mt-3 leading-relaxed">
            Payroll, benefits, benchmarking, and AI — in one flat-fee platform for UK small businesses.
          </p>
        </div>

        <div className="reveal reveal-delay-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8 max-w-md sm:max-w-none">
          <button onClick={onCtaClick}
            className="glow-coral inline-flex items-center justify-center gap-2 font-semibold bg-coral text-white px-8 py-4 rounded-full text-base hover:bg-coral-hover group">
            Get early access
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
          </button>
          <Link href="#book-demo" className="inline-flex items-center justify-center border border-white/[0.12] text-cream/70 px-8 py-4 rounded-full text-base hover:border-white/25 hover:text-cream">
            Book a demo
          </Link>
        </div>

        <div className="reveal reveal-delay-4 flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-cream/40 mb-16">
          {["HMRC compliant", "Flat fee", "Cancel anytime"].map((badge) => (
            <span key={badge} className="flex items-center gap-1.5"><Check size={13} className="text-green" />{badge}</span>
          ))}
        </div>

        <div className="reveal-scale hidden md:block tilt-card">
          <div style={{ transform: "perspective(1200px) rotateX(4deg)", transformOrigin: "top" }}>
            <HeroDashboard />
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 reveal reveal-delay-4">
        <ChevronDown size={20} className="text-cream/20 animate-bounce" />
      </div>
    </section>
  );
}

// ─── SOCIAL PROOF BAR ────────────────────────────────────────────────────────

const ALL_SECTORS = [
  { icon: Briefcase, label: "Professional Services" }, { icon: UtensilsCrossed, label: "Hospitality & Food" },
  { icon: Code2, label: "Tech & Software" }, { icon: HardHat, label: "Construction" },
  { icon: ShoppingBag, label: "Retail" }, { icon: Stethoscope, label: "Healthcare" },
  { icon: GraduationCap, label: "Education" }, { icon: Truck, label: "Logistics & Transport" },
  { icon: Sparkles, label: "Hair, Beauty & Fitness" }, { icon: Users, label: "Recruitment" },
  { icon: Calculator, label: "Accountancy" }, { icon: Palette, label: "Creative & Media" },
];

function SocialProofBar() {
  const doubled = [...ALL_SECTORS, ...ALL_SECTORS];
  return (
    <section className="py-section border-y border-white/[0.06] overflow-hidden" style={{ backgroundColor: "#0D1117" }}>
      <p className="reveal text-center text-label uppercase font-semibold text-cream/40 tracking-widest mb-8">Built for 12 UK sectors</p>
      <div className="marquee-wrapper overflow-hidden">
        <div className="marquee-track flex gap-3 w-max">
          {doubled.map(({ icon: Icon, label }, i) => (
            <div key={i} className="flex items-center gap-2.5 border border-white/[0.08] rounded-full px-5 py-2.5 flex-shrink-0 hover:border-white/20 hover:bg-white/[0.03]">
              <Icon size={14} className="text-cream/40" />
              <span className="text-sm text-cream/60 whitespace-nowrap font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PROBLEM ─────────────────────────────────────────────────────────────────

function ProblemSection() {
  return (
    <section className="py-section px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <p className="reveal text-label uppercase font-semibold text-coral tracking-widest mb-6">The problem</p>
        <h2 className="reveal reveal-delay-1 text-display-md font-display font-bold mb-12">
          <span className="text-cream">You run a business with people.</span><br />
          <span className="text-cream/30">You have no idea what they cost.</span>
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: "Scattered tools", body: "Payroll in one place, pensions in another, benefits in a spreadsheet. Nobody has the full picture." },
            { title: "Hidden costs", body: "Employer NI, pension contributions, turnover replacement — the real cost of your team is invisible." },
            { title: "Enterprise pricing", body: "Per-employee charges that punish you for growing. Built for companies 10x your size." },
          ].map((item, i) => (
            <div key={i} className={`reveal reveal-delay-${i + 1} border-t border-white/[0.08] pt-6`}>
              <h3 className="text-lg font-semibold text-cream mb-3">{item.title}</h3>
              <p className="text-body-sm text-cream/45 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FEATURES ────────────────────────────────────────────────────────────────

const FEATURES = [
  { icon: BarChart3, title: "People cost visibility", desc: "See your total cost per employee — salary, NI, pension, benefits — in one view. Updated in real time.", color: "#FF4D3D" },
  { icon: Scale, title: "Salary benchmarking", desc: "Compare your salaries against 1,830+ UK companies by industry, region, and company size.", color: "#FF4D3D" },
  { icon: ShieldCheck, title: "Salary sacrifice & NI savings", desc: "Automatically calculate and apply salary sacrifice schemes. Typical 20-person business saves £680/month.", color: "#00E27A" },
  { icon: Tag, title: "Benefits marketplace", desc: "Health, dental, cycle-to-work, EV schemes — browse, compare, and enrol. All in one place.", color: "#00E27A" },
  { icon: MessageCircle, title: "Ada AI assistant", desc: "Ask UK employment law, NI, payroll, and HR questions. Instant answers from an AI trained on UK regulation.", color: "#FF4D3D" },
  { icon: Leaf, title: "Olive wellbeing", desc: "Confidential mental health support for your employees. Financial health scoring with proactive nudges.", color: "#00E27A" },
];

function FeaturesSection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section id="features" className="py-section px-6 lg:px-8" style={{ backgroundColor: "#0D1117" }}>
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-16">
          <p className="reveal text-label uppercase font-semibold text-coral tracking-widest mb-6">Everything in one place</p>
          <h2 className="reveal reveal-delay-1 text-display-md font-display font-bold text-cream">
            Six tools that used to cost you six subscriptions.
          </h2>
        </div>

        {/* Top two features: split layout */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {FEATURES.slice(0, 2).map((f, i) => (
            <div key={i} className={`reveal reveal-delay-${i + 1} feature-card group rounded-2xl border border-white/[0.06] p-8 hover:border-white/[0.15]`} style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${f.color}12` }}>
                  <f.icon size={24} style={{ color: f.color }} />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-cream mb-2">{f.title}</h3>
                  <p className="text-body-sm text-cream/45 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Remaining features: grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.slice(2).map((f, i) => (
            <div key={i} className={`reveal reveal-delay-${(i % 4) + 1} feature-card group rounded-2xl border border-white/[0.06] p-6 hover:border-white/[0.15]`} style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${f.color}12` }}>
                <f.icon size={20} style={{ color: f.color }} />
              </div>
              <h3 className="text-lg font-semibold text-cream mb-2">{f.title}</h3>
              <p className="text-body-sm text-cream/45 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="reveal mt-12 text-center">
          <button onClick={onCtaClick} className="inline-flex items-center gap-2 text-sm font-semibold text-coral hover:text-coral-hover group">
            See all features <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── THE NUMBER ──────────────────────────────────────────────────────────────

function TheNumberSection({ onCtaClick }: { onCtaClick: () => void }) {
  const { ref, visible } = useInViewOnce();
  const stat1 = useCountUp(680, visible);
  const stat2 = useCountUp(1830, visible);
  const stat3 = useCountUp(5, visible);

  return (
    <section ref={ref} className="py-section px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <p className="reveal text-label uppercase font-semibold text-coral tracking-widest mb-6">By the numbers</p>

        <div className="grid md:grid-cols-3 gap-12 md:gap-8">
          {[
            { value: `£${stat1}`, suffix: "/mo", label: "Average NI savings for a 20-person business using salary sacrifice" },
            { value: stat2.toLocaleString(), suffix: "+", label: "UK companies in our benchmarking network across 12 industries" },
            { value: stat3.toString(), suffix: " min", label: "Average setup time. No migration, no consultants, no waiting" },
          ].map((s, i) => (
            <div key={i} className={`reveal reveal-delay-${i + 1}`}>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="font-display font-bold text-cream" style={{ fontSize: "clamp(3.5rem, 7vw, 5.5rem)", lineHeight: 1 }}>{s.value}</span>
                <span className="font-display font-bold text-coral" style={{ fontSize: "clamp(1.5rem, 3vw, 2.5rem)" }}>{s.suffix}</span>
              </div>
              <div className="h-px bg-gradient-to-r from-coral/40 to-transparent mb-4 line-reveal" />
              <p className="text-body-sm text-cream/45 leading-relaxed">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PRICING ─────────────────────────────────────────────────────────────────

function PricingSection({ onCtaClick }: { onCtaClick: () => void }) {
  const plans = [
    { name: "Starter", price: "59", was: "99", employees: "Up to 25 employees", features: ["Payroll reports", "Salary benchmarking", "Benefits marketplace", "Ada AI assistant", "Employee portal"] },
    { name: "Growth", price: "119", was: "199", employees: "Up to 100 employees", features: ["Everything in Starter", "Salary sacrifice & NI savings", "Pension tracking", "EWA (earned wage access)", "Olive wellbeing"], popular: true },
    { name: "Scale", price: "199", was: "349", employees: "Up to 250 employees", features: ["Everything in Growth", "Priority support", "Custom benefits", "Advanced analytics", "API access"] },
  ];

  return (
    <section id="pricing" className="py-section px-6 lg:px-8" style={{ backgroundColor: "#0D1117" }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="reveal text-label uppercase font-semibold text-coral tracking-widest mb-6">Founding member pricing</p>
          <h2 className="reveal reveal-delay-1 text-display-md font-display font-bold text-cream mb-4">Flat fee. No per-employee charges.</h2>
          <p className="reveal reveal-delay-2 text-body-lg text-cream/45">Free until 1st August 2026. 40% off locked forever after that.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <div key={i} className={`reveal reveal-delay-${i + 1} rounded-2xl border p-6 flex flex-col feature-card ${plan.popular ? "border-coral/30 bg-coral/[0.03]" : "border-white/[0.06] bg-white/[0.01]"}`} style={plan.popular ? { boxShadow: "0 0 40px rgba(255,77,61,0.08), 0 0 80px rgba(255,77,61,0.04)" } : {}}>
              {plan.popular && <span className="text-label uppercase font-semibold text-coral tracking-widest mb-4">Most popular</span>}
              <h3 className="text-xl font-display font-bold text-cream mb-1">{plan.name}</h3>
              <p className="text-body-sm text-cream/40 mb-4">{plan.employees}</p>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-display-sm font-display font-bold text-cream">£{plan.price}</span>
                <span className="text-sm text-cream/40">/month</span>
                <span className="text-sm text-cream/25 line-through ml-1">£{plan.was}</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-body-sm text-cream/60">
                    <Check size={14} className="text-green flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <button onClick={onCtaClick}
                className={`w-full py-3 rounded-xl text-sm font-semibold ${plan.popular ? "bg-coral text-white hover:bg-coral-hover glow-coral" : "border border-white/[0.10] text-cream/70 hover:border-white/20 hover:text-cream"}`}>
                Get started free
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── BOOK DEMO ───────────────────────────────────────────────────────────────

function BookDemoSection() {
  return (
    <section id="book-demo" className="py-section px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <p className="reveal text-label uppercase font-semibold text-coral tracking-widest mb-6">See it in action</p>
          <h2 className="reveal reveal-delay-1 text-display-sm font-display font-bold text-cream">Book a 20-minute demo</h2>
        </div>
        <div className="reveal reveal-delay-2 rounded-2xl overflow-hidden border border-white/[0.06]">
          <iframe src="https://calendly.com/jack-paply/paply-demo?embed_type=Inline&hide_gdpr_banner=1&background_color=111418&text_color=F4F3EF&primary_color=FF4D3D" width="100%" height="630" frameBorder="0" title="Book a Paply demo" className="block" />
        </div>
      </div>
    </section>
  );
}

// ─── CALCULATOR ──────────────────────────────────────────────────────────────

function CalcSection({ onCtaClick }: { onCtaClick: (prefill: CalcPrefill) => void }) {
  const [headcount, setHeadcount] = useState("20");
  const [avgSalary, setAvgSalary] = useState("35000");
  const [industryIdx, setIndustryIdx] = useState(0);
  const [regionIdx, setRegionIdx] = useState(0);

  const result = useMemo(() => {
    const inputs: CalcInputs = { headcount: Number(headcount) || 20, avgSalary: Number(avgSalary) || 35000, industry: INDUSTRIES[industryIdx]?.value || "professional", region: REGIONS[regionIdx]?.value || "uk_average" };
    return calcPeopleCost(inputs);
  }, [headcount, avgSalary, industryIdx, regionIdx]);

  return (
    <section className="py-section px-6 lg:px-8" style={{ backgroundColor: "#0D1117" }}>
      <div className="max-w-5xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="reveal text-label uppercase font-semibold text-coral tracking-widest mb-6">People cost calculator</p>
          <h2 className="reveal reveal-delay-1 text-display-sm font-display font-bold text-cream">What does your team actually cost?</h2>
        </div>

        <div className="reveal reveal-delay-2 grid md:grid-cols-2 gap-8">
          <div className="space-y-5">
            <div>
              <label className="text-body-sm text-cream/50 mb-2 block">Number of employees</label>
              <input type="number" value={headcount} onChange={(e) => setHeadcount(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="text-body-sm text-cream/50 mb-2 block">Average salary</label>
              <input type="number" value={avgSalary} onChange={(e) => setAvgSalary(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="text-body-sm text-cream/50 mb-2 block">Industry</label>
              <div className="relative">
                <select value={industryIdx} onChange={(e) => setIndustryIdx(Number(e.target.value))} className={SELECT_CLS}>
                  {INDUSTRIES.map((ind, i) => <option key={ind.value} value={i}>{ind.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-body-sm text-cream/50 mb-2 block">Region</label>
              <div className="relative">
                <select value={regionIdx} onChange={(e) => setRegionIdx(Number(e.target.value))} className={SELECT_CLS}>
                  {REGIONS.map((r, i) => <option key={r.value} value={i}>{r.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { label: "Total annual people cost", value: fmtGBP(result.totalPeopleCost), accent: "coral" },
              { label: "Employer NI", value: fmtGBP(result.totalNI), accent: "" },
              { label: "Pension contributions", value: fmtGBP(result.pension), accent: "" },
              { label: "Annual turnover cost", value: fmtGBP(result.turnoverCost), accent: "coral" },
              { label: "NI savings opportunity", value: fmtGBP(result.niSavingOpportunity), accent: "green" },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-3 border-b border-white/[0.06]">
                <span className="text-body-sm text-cream/50">{row.label}</span>
                <span className={`font-display font-bold text-lg ${row.accent === "coral" ? "text-coral" : row.accent === "green" ? "text-green" : "text-cream"}`}>{row.value}</span>
              </div>
            ))}
            <button
              onClick={() => onCtaClick({ industryLabel: INDUSTRIES[industryIdx]?.label, industryValue: INDUSTRIES[industryIdx]?.value, region: REGIONS[regionIdx]?.value, headcountNum: Number(headcount), avgSalary: Number(avgSalary), calcResult: result })}
              className="w-full mt-4 bg-coral text-white font-semibold py-3.5 rounded-xl text-sm hover:bg-coral-hover glow-coral">
              Get your full report
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── ACCOUNTANTS ─────────────────────────────────────────────────────────────

function AccountantsSection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section className="py-section px-6 lg:px-8">
      <div className="max-w-3xl mx-auto text-center">
        <p className="reveal text-label uppercase font-semibold text-green tracking-widest mb-6">For accountants</p>
        <h2 className="reveal reveal-delay-1 text-display-sm font-display font-bold text-cream mb-4">Earn 15% lifetime revenue share</h2>
        <p className="reveal reveal-delay-2 text-body-lg text-cream/45 mb-8 max-w-xl mx-auto">
          Refer your clients. They get the best people-cost platform in the UK. You get a partner portal and recurring revenue.
        </p>
        <div className="reveal reveal-delay-3 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/accountants" className="inline-flex items-center gap-2 font-semibold bg-surface border border-white/[0.10] text-cream px-6 py-3 rounded-full text-sm hover:border-white/20">
            Learn more <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── FINAL CTA ───────────────────────────────────────────────────────────────

function FinalCTASection({ onCtaClick }: { onCtaClick: () => void }) {
  return (
    <section className="relative py-section px-6 lg:px-8 border-t border-white/[0.06] overflow-hidden" style={{ backgroundColor: "#0D1117" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255,77,61,0.06) 0%, transparent 70%)" }} />
      <div className="max-w-3xl mx-auto text-center relative z-10">
        <h2 className="reveal text-display-md font-display font-bold mb-4">
          <span className="text-cream">Ready to see what your</span><br /><span className="gradient-text">people actually cost?</span>
        </h2>
        <p className="reveal reveal-delay-1 text-body-lg font-serif italic text-cream/50 mb-8">
          Free until August. 40% off locked forever. First 100 founders only.
        </p>
        <div className="reveal reveal-delay-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button onClick={onCtaClick}
            className="glow-coral inline-flex items-center gap-2 font-semibold bg-coral text-white px-8 py-4 rounded-full text-base hover:bg-coral-hover group">
            Get early access <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
          </button>
          <Link href="#book-demo" className="inline-flex items-center justify-center border border-white/[0.12] text-cream/70 px-8 py-4 rounded-full text-base hover:border-white/25 hover:text-cream">
            Book a demo
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────

function FooterSection() {
  return (
    <footer className="border-t border-white/[0.06] py-12 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <PaplyLogo size={7} />
              <span className="font-display font-bold text-cream">Paply</span>
            </div>
            <p className="text-body-sm text-cream/40 leading-relaxed">Finally know what your people cost.</p>
          </div>
          {[
            { title: "Product", links: [{ label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Calculator", href: "/intelligence" }, { label: "Roadmap", href: "/roadmap" }] },
            { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Blog", href: "/blog" }, { label: "Careers", href: "/careers" }, { label: "Partners", href: "/accountants" }] },
            { title: "Legal", links: [{ label: "Terms", href: "/terms" }, { label: "Privacy", href: "/privacy" }, { label: "Security", href: "/security" }] },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-label uppercase font-semibold text-cream/40 tracking-widest mb-4">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => <li key={l.label}><Link href={l.href} className="text-body-sm text-cream/50 hover:text-cream">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-cream/30">&copy; {new Date().getFullYear()} Paply Ltd. All rights reserved.</p>
          <p className="text-xs text-cream/30">hello@paply.io</p>
        </div>
      </div>
    </footer>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPrefill, setModalPrefill] = useState<CalcPrefill | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useRevealAll();

  const openModal = useCallback((prefill?: CalcPrefill) => { setModalPrefill(prefill ?? null); setModalOpen(true); }, []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const handleSuccess = useCallback((msg: string) => { setModalOpen(false); setToast(msg); setTimeout(() => setToast(null), 5000); }, []);

  return (
    <SmoothScroll>
      <div className="font-sans" style={{ backgroundColor: "#080B0F" }}>
        <NavBar onCtaClick={() => openModal()} />
        <HeroSection onCtaClick={() => openModal()} />
        <SocialProofBar />
        <ProblemSection />
        <FeaturesSection onCtaClick={() => openModal()} />
        <TheNumberSection onCtaClick={() => openModal()} />
        <CalcSection onCtaClick={openModal} />
        <PricingSection onCtaClick={() => openModal()} />
        <BookDemoSection />
        <AccountantsSection onCtaClick={() => openModal()} />
        <FinalCTASection onCtaClick={() => openModal()} />
        <FooterSection />

        <EarlyAccessModal open={modalOpen} onClose={closeModal} onSuccess={handleSuccess} prefill={modalPrefill ?? undefined} />
        <AnimatePresence>{toast && <Toast message={toast} onDismiss={() => setToast(null)} />}</AnimatePresence>
      </div>
    </SmoothScroll>
  );
}
