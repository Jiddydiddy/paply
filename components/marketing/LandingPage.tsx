"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import Link from "next/link";
import {
  BarChart3,
  Scale,
  ShieldCheck,
  MessageCircle,
  Menu,
  X,
  Check,
  Leaf,
  TrendingUp,
  Users,
  Building2,
  Wrench,
  ShoppingBag,
  Briefcase,
} from "lucide-react";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizePath(
  data: number[],
  w: number,
  h: number,
  pad = 10
): string {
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

function normalizeArea(
  data: number[],
  w: number,
  h: number,
  pad = 10
): string {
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

// ─── Counter hook ─────────────────────────────────────────────────────────────

function useCountUp(target: number, started: boolean, duration = 2200): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    setVal(0);
    const steps = 72;
    const interval = (duration / steps);
    let current = 0;
    const timer = setInterval(() => {
      current += target / steps;
      if (current >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(Math.round(current));
      }
    }, interval);
    return () => clearInterval(timer);
  }, [started, target, duration]);
  return val;
}

// ─── Fade-up variant ──────────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: [0.21, 0.47, 0.32, 0.98] },
  }),
};

// ─── Section wrapper ──────────────────────────────────────────────────────────

function FadeSection({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      custom={delay}
      variants={fadeUp}
    >
      {children}
    </motion.div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────

function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = ["Product", "Pricing", "For Accountants", "About"];

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "border-b border-white/[0.08]" : ""
        }`}
        style={{ backgroundColor: "rgba(8,11,15,0.92)", backdropFilter: "blur(20px)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
                <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
                  <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
                </svg>
              </div>
              <span className="font-display font-bold text-base text-cream">Paply</span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-8">
              {links.map((l) => (
                <Link
                  key={l}
                  href={l === "Pricing" ? "#pricing" : l === "For Accountants" ? "#accountants" : "#"}
                  className="text-sm text-cream/60 hover:text-cream transition-colors"
                >
                  {l}
                </Link>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm text-cream/70 hover:text-cream transition-colors px-4 py-2"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="text-sm font-semibold bg-coral text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
              >
                Start free
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 text-cream/60 hover:text-cream transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 inset-x-0 z-40 border-b border-white/[0.06]"
            style={{ backgroundColor: "#080B0F" }}
          >
            <div className="px-4 py-6 space-y-4">
              {links.map((l) => (
                <Link
                  key={l}
                  href="#"
                  className="block text-base text-cream/70 hover:text-cream transition-colors py-2"
                  onClick={() => setMobileOpen(false)}
                >
                  {l}
                </Link>
              ))}
              <div className="pt-4 space-y-3 border-t border-white/[0.06]">
                <Link href="/login" className="block text-center py-2.5 text-cream/70 border border-white/10 rounded-lg">
                  Sign in
                </Link>
                <Link href="/signup" className="block text-center py-2.5 font-semibold bg-coral text-white rounded-lg">
                  Start free — no card needed
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Hero Dashboard Mockup ────────────────────────────────────────────────────

const COST_DATA = [14200, 14800, 15100, 15600, 16200, 16800, 17200, 17600, 18000, 18200, 18350, 18420];
const BENEFITS_DATA = [3200, 3400, 3600, 3800, 4000, 4200, 4400, 4600, 4800, 5000, 5100, 5200];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const BENCH_ROWS = [
  { dept: "Engineering", salary: "£52,000", status: "Below market", pct: "-10%", col: "coral" },
  { dept: "Marketing", salary: "£38,000", status: "Competitive", pct: "+2%", col: "green" },
  { dept: "Sales", salary: "£35,000", status: "Below market", pct: "-17%", col: "coral" },
  { dept: "Operations", salary: "£32,000", status: "Above market", pct: "+5%", col: "green" },
];

function HeroDashboard() {
  const W = 520;
  const H = 110;
  const costPath = normalizePath(COST_DATA, W, H);
  const benefitsPath = normalizePath(BENEFITS_DATA, W, H);
  const costArea = normalizeArea(COST_DATA, W, H);
  const benefitsArea = normalizeArea(BENEFITS_DATA, W, H);

  return (
    <div
      className="w-full rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl"
      style={{ backgroundColor: "#0D1117" }}
    >
      {/* Titlebar */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-coral rounded-md flex items-center justify-center">
            <svg viewBox="0 0 20 20" fill="white" className="w-3 h-3">
              <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
            </svg>
          </div>
          <span className="text-xs font-semibold text-cream font-display">Paply</span>
          <span className="text-xs text-cream/30 mx-1">/</span>
          <span className="text-xs text-cream/50">Dashboard</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-green/10 border border-green/20 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green" />
            <span className="text-[10px] text-green font-medium">Live</span>
          </div>
          <div className="w-6 h-6 rounded-full bg-coral/20 border border-coral/30 flex items-center justify-center">
            <span className="text-[9px] font-bold text-coral">JD</span>
          </div>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-0 border-b border-white/[0.06]">
        {[
          { label: "People cost this month", value: "£18,420", sub: "↑ 3.4% vs last month", col: "#FF4D3D" },
          { label: "Headcount", value: "20", sub: "2 contractors", col: "#F4F3EF" },
          { label: "Next payroll", value: "4 days", sub: "28 May 2026", col: "#F4F3EF" },
          { label: "Benefits active", value: "6", sub: "£4,280 savings/yr", col: "#00E27A" },
        ].map((card, i) => (
          <div
            key={i}
            className={`px-4 py-4 ${i < 3 ? "border-r border-white/[0.06]" : ""}`}
          >
            <p className="text-[10px] text-cream/40 mb-1.5 font-medium uppercase tracking-wider">{card.label}</p>
            <p className="text-lg font-bold font-display" style={{ color: card.col }}>{card.value}</p>
            <p className="text-[10px] mt-0.5" style={{ color: "rgba(244,243,239,0.35)" }}>{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Chart + Benchmarking */}
      <div className="grid grid-cols-5 gap-0">
        {/* Chart */}
        <div className="col-span-3 p-4 border-r border-white/[0.06]">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-semibold text-cream/80">People cost trend</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-0.5 rounded bg-coral" />
                <span className="text-[9px] text-cream/40">Total cost</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-0.5 rounded bg-green" />
                <span className="text-[9px] text-cream/40">Benefits</span>
              </div>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: 90 }}>
            <defs>
              <linearGradient id="coralGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF4D3D" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#FF4D3D" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00E27A" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#00E27A" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Grid lines */}
            {[0.25, 0.5, 0.75].map((frac) => (
              <line
                key={frac}
                x1={0}
                y1={H * frac}
                x2={W}
                y2={H * frac}
                stroke="rgba(255,255,255,0.04)"
                strokeWidth={1}
              />
            ))}
            <path d={costArea} fill="url(#coralGrad)" />
            <path d={benefitsArea} fill="url(#greenGrad)" />
            <path d={costPath} fill="none" stroke="#FF4D3D" strokeWidth={2} strokeLinejoin="round" />
            <path d={benefitsPath} fill="none" stroke="#00E27A" strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          {/* Month labels */}
          <div className="flex justify-between mt-1 px-2.5">
            {MONTHS.filter((_, i) => i % 2 === 0).map((m) => (
              <span key={m} className="text-[8px] text-cream/25">{m}</span>
            ))}
          </div>
        </div>

        {/* Benchmarking */}
        <div className="col-span-2 p-4">
          <p className="text-[11px] font-semibold text-cream/80 mb-3">Salary benchmarking</p>
          <div className="space-y-2.5">
            {BENCH_ROWS.map((row) => (
              <div key={row.dept} className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-medium text-cream/80">{row.dept}</p>
                  <p className="text-[9px] font-mono text-cream/35">{row.salary}</p>
                </div>
                <div
                  className="text-[9px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    color: row.col === "coral" ? "#FF4D3D" : "#00E27A",
                    backgroundColor: row.col === "coral" ? "rgba(255,77,61,0.12)" : "rgba(0,226,122,0.10)",
                  }}
                >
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

function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-4 overflow-hidden"
      style={{ backgroundColor: "#080B0F" }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(255,77,61,0.08) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(255,77,61,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="inline-flex items-center gap-2 border border-white/[0.08] rounded-full px-4 py-1.5 text-xs text-cream/50">
            <span className="w-1.5 h-1.5 rounded-full bg-green" />
            Now live for UK small businesses
          </div>
        </motion.div>

        {/* Heading */}
        <div className="text-center mb-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="font-display font-bold leading-[1.05] tracking-tight"
            style={{ fontSize: "clamp(44px, 7vw, 88px)" }}
          >
            <span className="text-cream">Finally know what</span>
            <br />
            <span className="text-cream">your people </span>
            <span className="text-coral">cost.</span>
          </motion.h1>
        </div>

        {/* Sub-tagline */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="text-center mx-auto mb-10 leading-relaxed"
          style={{
            maxWidth: 540,
            fontSize: 18,
            color: "rgba(244,243,239,0.55)",
            lineHeight: 1.75,
          }}
        >
          See what your people actually cost, whether salaries are competitive, and what levers you can pull — all in one place.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8"
        >
          <Link
            href="/signup"
            className="w-full sm:w-auto text-center font-semibold bg-coral text-white px-7 py-3.5 rounded-xl text-base hover:opacity-90 transition-opacity shadow-lg"
            style={{ boxShadow: "0 8px 32px rgba(255,77,61,0.25)" }}
          >
            Start free — no card needed
          </Link>
          <Link
            href="#features"
            className="w-full sm:w-auto text-center border border-white/[0.12] text-cream/70 px-7 py-3.5 rounded-xl text-base hover:border-white/25 hover:text-cream transition-all"
          >
            See how it works →
          </Link>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex items-center justify-center gap-4 mb-16 flex-wrap"
        >
          {["HMRC compliant", "Flat fee pricing", "Cancel anytime"].map((badge, i) => (
            <span key={badge} className="flex items-center gap-3 text-xs text-cream/35">
              {i > 0 && <span className="w-1 h-1 rounded-full bg-cream/20" />}
              <span className="flex items-center gap-1.5">
                <Check size={11} className="text-green" />
                {badge}
              </span>
            </span>
          ))}
        </motion.div>

        {/* Dashboard mockup */}
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="relative"
        >
          {/* Glow behind mockup */}
          <div
            className="absolute inset-0 -z-10 rounded-3xl blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse 60% 40% at 50% 60%, rgba(255,77,61,0.12) 0%, transparent 70%)",
              transform: "translateY(10%) scale(1.1)",
            }}
          />
          <div
            style={{
              transform: "perspective(1200px) rotateX(4deg)",
              transformOrigin: "center top",
            }}
          >
            <HeroDashboard />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── SOCIAL PROOF BAR ─────────────────────────────────────────────────────────

function SocialProofBar() {
  const sectors = [
    { icon: Briefcase, label: "Professional Services" },
    { icon: Building2, label: "Hospitality" },
    { icon: TrendingUp, label: "Tech Startups" },
    { icon: Wrench, label: "Construction" },
    { icon: ShoppingBag, label: "Retail" },
  ];
  return (
    <section
      className="py-10 border-y border-white/[0.06]"
      style={{ backgroundColor: "#111418" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeSection>
          <p className="text-center text-xs font-medium text-cream/30 uppercase tracking-widest mb-6">
            Used by founders across 12 sectors
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {sectors.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 border border-white/[0.07] rounded-full px-4 py-2"
              >
                <Icon size={13} className="text-cream/35" />
                <span className="text-sm text-cream/50">{label}</span>
              </div>
            ))}
          </div>
        </FadeSection>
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
          {/* Left: counter */}
          <FadeSection>
            <div ref={counterRef} className="text-center md:text-left">
              <div
                className="font-display font-bold leading-none mb-6"
                style={{ fontSize: "clamp(80px, 12vw, 130px)", color: "#FF4D3D" }}
              >
                £{count.toLocaleString("en-GB")}
              </div>
              <p className="text-lg md:text-xl text-cream/55 leading-relaxed max-w-sm mx-auto md:mx-0">
                Left on the table every year by the average 20-person UK business in unclaimed savings and missed efficiencies.
              </p>
            </div>
          </FadeSection>

          {/* Right: problems */}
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

        {/* "There's a better way" */}
        <FadeSection delay={0.3}>
          <div className="mt-24 text-center">
            <p className="italic text-lg text-cream/30 mb-4">There&apos;s a better way.</p>
            <div className="relative mx-auto w-24 h-px overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-coral"
                initial={{ scaleX: 0, originX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4 }}
              />
            </div>
          </div>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FEATURES ─────────────────────────────────────────────────────────────────

function FeaturesSection() {
  const cards = [
    {
      icon: BarChart3,
      title: "CFO Dashboard",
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
      desc: "Compare your salaries against 1,830+ UK companies by industry, region, and size. Know if you're competitive before your best employee resigns.",
      mini: (
        <div className="mt-5 rounded-xl p-3 border border-white/[0.06]" style={{ backgroundColor: "#080B0F" }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-cream/70">Engineering</p>
              <p className="text-[10px] font-mono text-cream/30">£52,000</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-coral/10 text-coral">Below market −10%</span>
          </div>
        </div>
      ),
    },
    {
      icon: ShieldCheck,
      title: "Payroll & Compliance",
      desc: "Run HMRC-compliant payroll in under 20 minutes. RTI submissions, auto enrolment, digital payslips — handled automatically, every time.",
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
      icon: MessageCircle,
      title: "Ada, AI agony aunt",
      desc: "Ask Ada anything — HMRC deadlines, employment law, difficult conversations. Real answers. No disclaimers. Available 24/7.",
      mini: (
        <div className="mt-5 rounded-xl p-3 border border-white/[0.06]" style={{ backgroundColor: "#080B0F" }}>
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-coral flex-shrink-0 flex items-center justify-center">
              <span className="text-[8px] font-bold text-white">A</span>
            </div>
            <p className="text-[10px] text-cream/55 leading-relaxed">Your employer NI this month is £3,240. Here&apos;s how to cut it by £680...</p>
          </div>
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

        <div className="grid md:grid-cols-2 gap-5">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <FadeSection key={card.title} delay={i * 0.08}>
                <div
                  className="rounded-2xl p-7 border border-white/[0.07] h-full hover:border-white/[0.12] transition-colors"
                  style={{ backgroundColor: "#111418" }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                    style={{ backgroundColor: "rgba(255,77,61,0.12)" }}
                  >
                    <Icon size={20} className="text-coral" />
                  </div>
                  <h3 className="font-display font-bold text-cream text-lg mb-2">{card.title}</h3>
                  <p className="text-sm text-cream/50 leading-relaxed">{card.desc}</p>
                  {card.mini}
                </div>
              </FadeSection>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── ADA ──────────────────────────────────────────────────────────────────────

function AdaSection() {
  const messages = [
    { from: "user", text: "My employee keeps calling in sick on Mondays. What can I do?" },
    {
      from: "ada",
      text: "You can address this — but there's a right way. Start with an informal return-to-work conversation after each absence. After 4 separate absences in 12 months, the Bradford Factor kicks in and you can move to a formal process. Want me to walk you through what to say?",
    },
    { from: "user", text: "What's the Bradford Factor?" },
    {
      from: "ada",
      text: "Great question. It's a formula that heavily penalises frequent short absences over one long one — which is exactly why Monday patterns score high. A score above 450 in 52 weeks is typically grounds for formal review.",
    },
  ];

  return (
    <section className="py-28 md:py-36 px-4" style={{ backgroundColor: "#111418" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
          {/* Chat mockup */}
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
                  <span className="w-1.5 h-1.5 rounded-full bg-green" />
                  <span className="text-[10px] text-green">Online</span>
                </div>
              </div>
              <div className="p-5 space-y-4 max-h-80 overflow-hidden">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {m.from === "ada" && (
                      <div className="w-6 h-6 rounded-full bg-coral flex-shrink-0 mt-1 mr-2.5 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-white">A</span>
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        m.from === "user"
                          ? "rounded-tr-sm border border-white/[0.06] text-cream/60"
                          : "rounded-tl-sm border border-white/[0.06] text-cream/80"
                      }`}
                      style={{
                        backgroundColor: m.from === "user" ? "#1A1F26" : "#161B22",
                      }}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-5 pb-5">
                <div
                  className="flex items-center gap-3 rounded-xl px-4 py-3 border border-white/[0.06]"
                  style={{ backgroundColor: "#161B22" }}
                >
                  <span className="text-sm text-cream/20 flex-1">Ask Ada anything...</span>
                  <div className="w-6 h-6 rounded-lg bg-coral/80 flex items-center justify-center">
                    <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
                <p className="text-[10px] text-cream/20 text-center mt-3 italic">Ada has heard it all. Nothing is too embarrassing.</p>
              </div>
            </div>
          </FadeSection>

          {/* Text */}
          <FadeSection delay={0.1}>
            <div>
              <div
                className="inline-flex items-center gap-2 border border-white/[0.08] rounded-full px-3 py-1.5 text-xs text-cream/40 mb-6"
              >
                <MessageCircle size={11} className="text-coral" />
                Ada, AI agony aunt
              </div>
              <h2
                className="font-display font-bold text-cream mb-6 leading-tight"
                style={{ fontSize: "clamp(28px, 3.5vw, 44px)" }}
              >
                Your most knowledgeable friend — who happens to know everything about HMRC.
              </h2>
              <p className="text-base text-cream/50 leading-relaxed mb-8">
                Ada is Paply&apos;s AI agony aunt — warm, direct, and genuinely helpful. She gives you real answers to the questions you&apos;d otherwise Google at midnight.
              </p>
              <ul className="space-y-4 mb-10">
                {[
                  "Employment law questions answered instantly",
                  "HMRC deadlines and compliance reminders",
                  "Salary negotiation and benchmarking guidance",
                  "Difficult people situations handled with care",
                  "Available 24/7 — no waiting for your accountant",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check size={14} className="text-coral flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-cream/60">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-6 py-3 rounded-xl text-sm hover:opacity-90 transition-opacity"
                style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.2)" }}
              >
                Ask Ada your first question →
              </Link>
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
    { emoji: "😊", label: "Great" },
    { emoji: "🙂", label: "Good" },
    { emoji: "😐", label: "OK" },
    { emoji: "😔", label: "Not great" },
    { emoji: "😞", label: "Struggling" },
  ];

  const handleSelect = useCallback((label: string) => {
    setSelected(label);
  }, []);

  return (
    <section className="py-28 md:py-36 px-4 overflow-hidden" style={{ backgroundColor: "#080B0F" }}>
      {/* Warm ambient tint for Olive section */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 50% 40% at 50% 50%, rgba(0,226,122,0.03) 0%, transparent 70%)",
        }}
      />
      <div className="relative max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
          {/* Text */}
          <FadeSection>
            <div>
              <div className="inline-flex items-center gap-2 border border-green/20 rounded-full px-3 py-1.5 text-xs text-green/70 mb-6 bg-green/5">
                <Leaf size={11} className="text-green" />
                Olive, wellbeing companion
              </div>
              <h2
                className="font-display font-bold text-cream mb-6 leading-tight"
                style={{ fontSize: "clamp(28px, 3.5vw, 44px)" }}
              >
                Your team deserves someone to talk to.
              </h2>
              <p className="text-base text-cream/50 leading-relaxed mb-8">
                Olive is Paply&apos;s employee wellbeing companion. When someone on your team is struggling — with work, money, or just life — Olive listens. Then connects them to the right support.
              </p>
              <ul className="space-y-4">
                {[
                  "Completely private — you never see conversations",
                  "Signposts to EAP, IFAs, and mental health services",
                  "Mood tracking and wellbeing trend data for employers",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Leaf size={14} className="text-green flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-cream/60">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeSection>

          {/* Phone frame */}
          <FadeSection delay={0.1}>
            <div className="flex justify-center">
              {/* Phone outer */}
              <div
                className="relative rounded-[40px] p-[3px] shadow-2xl"
                style={{
                  width: 280,
                  background: "linear-gradient(145deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03))",
                }}
              >
                {/* Phone inner bezel */}
                <div
                  className="rounded-[38px] overflow-hidden border border-white/[0.04]"
                  style={{ backgroundColor: "#0D1117" }}
                >
                  {/* Status bar */}
                  <div className="flex items-center justify-between px-6 pt-4 pb-2">
                    <span className="text-[10px] text-cream/30 font-medium">9:41</span>
                    <div className="w-16 h-4 rounded-full bg-black/60 border border-white/[0.06]" />
                    <div className="flex items-center gap-1">
                      <div className="flex gap-0.5 items-end h-3">
                        {[2, 3, 4, 3].map((h, i) => (
                          <div key={i} className="w-0.5 rounded-sm bg-cream/40" style={{ height: h * 3 }} />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Chat area */}
                  <div className="px-4 pb-4">
                    {/* Header */}
                    <div className="flex items-center gap-2.5 py-3 border-b border-white/[0.06] mb-4">
                      <div className="w-9 h-9 rounded-full bg-green flex items-center justify-center">
                        <span className="text-sm font-bold text-background">O</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-cream">Olive</p>
                        <p className="text-[9px] text-cream/30">Always here for you</p>
                      </div>
                    </div>

                    {/* Olive greeting */}
                    <div className="flex items-start gap-2 mb-4">
                      <div className="w-6 h-6 rounded-full bg-green flex-shrink-0 flex items-center justify-center">
                        <span className="text-[8px] font-bold text-background">O</span>
                      </div>
                      <div
                        className="rounded-2xl rounded-tl-sm px-3 py-2.5 text-xs leading-relaxed text-cream/75"
                        style={{ backgroundColor: "#161B22" }}
                      >
                        Hi, I&apos;m Olive 🌿 How are you feeling today?
                      </div>
                    </div>

                    {/* Mood pills */}
                    <div className="flex flex-wrap gap-1.5 mb-4 pl-8">
                      {moods.map((m) => (
                        <button
                          key={m.label}
                          onClick={() => handleSelect(m.label)}
                          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium transition-all"
                          style={{
                            backgroundColor:
                              selected === m.label
                                ? "rgba(255,77,61,0.2)"
                                : "rgba(255,255,255,0.04)",
                            border: `1px solid ${
                              selected === m.label
                                ? "rgba(255,77,61,0.4)"
                                : "rgba(255,255,255,0.07)"
                            }`,
                            color:
                              selected === m.label
                                ? "#FF4D3D"
                                : "rgba(244,243,239,0.5)",
                          }}
                        >
                          <span>{m.emoji}</span>
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Follow-up from Olive */}
                    {selected && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2"
                      >
                        <div className="w-6 h-6 rounded-full bg-green flex-shrink-0 flex items-center justify-center">
                          <span className="text-[8px] font-bold text-background">O</span>
                        </div>
                        <div
                          className="rounded-2xl rounded-tl-sm px-3 py-2.5 text-xs leading-relaxed text-cream/75"
                          style={{ backgroundColor: "#161B22" }}
                        >
                          I&apos;m sorry. Do you want to tell me what&apos;s been going on? I&apos;m here and I&apos;ve got time.
                        </div>
                      </motion.div>
                    )}

                    {/* Input bar */}
                    <div
                      className="mt-4 flex items-center gap-2 rounded-full px-4 py-2.5 border border-white/[0.06]"
                      style={{ backgroundColor: "#161B22" }}
                    >
                      <span className="text-[10px] text-cream/20 flex-1">Message Olive...</span>
                      <div className="w-5 h-5 rounded-full bg-green/80 flex items-center justify-center">
                        <svg viewBox="0 0 12 12" fill="none" className="w-2.5 h-2.5">
                          <path d="M2 6h8M6 2l4 4-4 4" stroke="#080B0F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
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

function TheNumberSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const count = useCountUp(8000, inView, 2500);

  const stats = [
    { value: "20 min", label: "Average payroll run time" },
    { value: "£680", label: "Average monthly NI saving" },
    { value: "72/100", label: "UK SME average happiness score — where does your team sit?" },
  ];

  return (
    <section
      className="py-28 md:py-36 px-4 text-center relative overflow-hidden"
      style={{ backgroundColor: "#080B0F" }}
    >
      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "200px",
        }}
      />
      <div className="relative max-w-4xl mx-auto">
        <div ref={ref}>
          <FadeSection>
            <div
              className="font-display font-bold leading-none mb-6"
              style={{ fontSize: "clamp(90px, 15vw, 150px)", color: "#FF4D3D" }}
            >
              £{count.toLocaleString("en-GB")}
            </div>
            <p className="text-xl text-cream/45 mb-16 max-w-md mx-auto">
              Average annual saving for a 20-person business using Paply.
            </p>
          </FadeSection>
        </div>

        <div className="grid md:grid-cols-3 gap-6 md:gap-8 mb-14">
          {stats.map((s, i) => (
            <FadeSection key={s.value} delay={i * 0.1}>
              <div className="rounded-2xl p-6 border border-white/[0.07]" style={{ backgroundColor: "#111418" }}>
                <p className="font-display font-bold text-cream text-3xl mb-2">{s.value}</p>
                <p className="text-sm text-cream/40 leading-relaxed">{s.label}</p>
              </div>
            </FadeSection>
          ))}
        </div>

        <FadeSection delay={0.3}>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-8 py-4 rounded-xl text-base hover:opacity-90 transition-opacity"
            style={{ boxShadow: "0 8px 32px rgba(255,77,61,0.22)" }}
          >
            Calculate your saving →
          </Link>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── PRICING ──────────────────────────────────────────────────────────────────

function PricingSection() {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: "Starter",
      monthlyAnnual: 99,
      monthlyMonthly: 119,
      limit: "Up to 15 employees",
      popular: false,
      features: [
        "Payroll & HMRC compliance",
        "CFO dashboard",
        "Employee portal",
        "Holiday & absence",
        "Ada AI assistant",
        "Email support",
      ],
    },
    {
      name: "Growth",
      monthlyAnnual: 199,
      monthlyMonthly: 239,
      limit: "Up to 50 employees",
      popular: true,
      features: [
        "Everything in Starter",
        "Benefits marketplace",
        "Salary sacrifice & NI savings",
        "Salary benchmarking",
        "Happiness surveys",
        "Earned wage access",
        "Priority support",
      ],
    },
    {
      name: "Scale",
      monthlyAnnual: 349,
      monthlyMonthly: 419,
      limit: "Up to 250 employees",
      popular: false,
      features: [
        "Everything in Growth",
        "Advanced analytics",
        "Custom rewards",
        "Dedicated account manager",
        "SLA guarantee",
        "White-label employee portal",
      ],
    },
  ];

  return (
    <section id="pricing" className="py-28 md:py-36 px-4" style={{ backgroundColor: "#111418" }}>
      <div className="max-w-7xl mx-auto">
        <FadeSection>
          <div className="text-center mb-14">
            <h2
              className="font-display font-bold text-cream mb-4"
              style={{ fontSize: "clamp(32px, 4vw, 52px)" }}
            >
              Simple pricing. No surprises.
            </h2>
            <p className="text-lg text-cream/45 mb-8">
              One flat fee. Everything included. No per-employee charges that punish growth.
            </p>

            {/* Toggle */}
            <div className="inline-flex items-center gap-3 border border-white/[0.07] rounded-full p-1">
              <button
                onClick={() => setAnnual(true)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  annual
                    ? "bg-coral text-white shadow-sm"
                    : "text-cream/50 hover:text-cream"
                }`}
              >
                Annual
              </button>
              <button
                onClick={() => setAnnual(false)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  !annual
                    ? "bg-coral text-white shadow-sm"
                    : "text-cream/50 hover:text-cream"
                }`}
              >
                Monthly
              </button>
              {annual && (
                <span className="mr-2 text-xs font-semibold text-coral bg-coral/10 border border-coral/20 px-2.5 py-1 rounded-full">
                  Save 17%
                </span>
              )}
            </div>
          </div>
        </FadeSection>

        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <FadeSection key={plan.name} delay={i * 0.08}>
              <div
                className={`relative rounded-2xl p-7 h-full flex flex-col border transition-all ${
                  plan.popular
                    ? "border-coral/30"
                    : "border-white/[0.07] hover:border-white/[0.12]"
                }`}
                style={{
                  backgroundColor: plan.popular ? "#161020" : "#0D1117",
                  boxShadow: plan.popular
                    ? "0 0 40px rgba(255,77,61,0.08), 0 1px 0 rgba(255,77,61,0.2) inset"
                    : undefined,
                }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-coral text-white text-[11px] font-bold px-3 py-1 rounded-full">
                      Most popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="font-display font-bold text-cream text-lg mb-1">{plan.name}</h3>
                  <p className="text-xs text-cream/35 mb-5">{plan.limit}</p>
                  <div className="flex items-end gap-1">
                    <motion.span
                      key={`${plan.name}-${annual}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-display font-bold text-cream text-4xl"
                    >
                      £{annual ? plan.monthlyAnnual : plan.monthlyMonthly}
                    </motion.span>
                    <span className="text-cream/35 text-sm mb-1.5">/mo</span>
                  </div>
                  {annual && (
                    <p className="text-[11px] text-cream/25 mt-1">
                      billed annually · £{(annual ? plan.monthlyAnnual : plan.monthlyMonthly) * 12}/yr
                    </p>
                  )}
                </div>

                <ul className="space-y-3 flex-1 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check
                        size={14}
                        className={plan.popular ? "text-coral flex-shrink-0 mt-0.5" : "text-green flex-shrink-0 mt-0.5"}
                      />
                      <span className="text-sm text-cream/60">{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={`block text-center font-semibold py-3 rounded-xl text-sm transition-opacity hover:opacity-90 ${
                    plan.popular
                      ? "bg-coral text-white"
                      : "border border-white/[0.12] text-cream/70 hover:text-cream hover:border-white/25"
                  }`}
                  style={
                    plan.popular
                      ? { boxShadow: "0 4px 16px rgba(255,77,61,0.2)" }
                      : undefined
                  }
                >
                  Start free trial
                </Link>
              </div>
            </FadeSection>
          ))}
        </div>

        <FadeSection delay={0.3}>
          <p className="text-center text-sm text-cream/30 mt-8">
            14-day free trial on all plans. No credit card required. Cancel anytime.
          </p>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FOR ACCOUNTANTS ──────────────────────────────────────────────────────────

function AccountantsSection() {
  return (
    <section id="accountants" className="py-28 md:py-36 px-4" style={{ backgroundColor: "#080B0F" }}>
      <div className="max-w-7xl mx-auto">
        <FadeSection>
          <div
            className="rounded-2xl p-8 md:p-12 border border-white/[0.07] overflow-hidden relative"
            style={{
              backgroundColor: "#111418",
              borderLeft: "3px solid #FF4D3D",
            }}
          >
            {/* Ambient */}
            <div
              className="absolute top-0 left-0 w-64 h-64 pointer-events-none"
              style={{
                background: "radial-gradient(ellipse at 0% 0%, rgba(255,77,61,0.06) 0%, transparent 70%)",
              }}
            />
            <div className="relative grid md:grid-cols-2 gap-12 items-center">
              {/* Left */}
              <div>
                <p className="text-xs font-medium text-coral/70 uppercase tracking-widest mb-4">Partner Programme</p>
                <h2
                  className="font-display font-bold text-cream mb-5 leading-tight"
                  style={{ fontSize: "clamp(26px, 3vw, 40px)" }}
                >
                  Built to be recommended by your accountant.
                </h2>
                <p className="text-base text-cream/50 leading-relaxed mb-8">
                  Paply has a dedicated accountant partner portal. Refer your clients, earn 15% lifetime revenue share, and give them a platform that answers the questions they keep calling you about.
                </p>
                <Link
                  href="/partners"
                  className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-6 py-3 rounded-xl text-sm hover:opacity-90 transition-opacity"
                >
                  Become a partner →
                </Link>
              </div>

              {/* Right: benefit cards */}
              <div className="space-y-4">
                {[
                  {
                    icon: "💰",
                    text: "15% lifetime revenue share on every client you refer",
                  },
                  {
                    icon: "📊",
                    text: "One dashboard — full visibility across all your clients",
                  },
                  {
                    icon: "🔔",
                    text: "HMRC compliance alerts before deadlines, not after",
                  },
                ].map((item) => (
                  <div
                    key={item.text}
                    className="flex items-start gap-4 rounded-xl p-4 border border-white/[0.06]"
                    style={{ backgroundColor: "#0D1117" }}
                  >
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

function FinalCTASection() {
  return (
    <section
      className="min-h-screen flex items-center justify-center py-28 px-4 relative overflow-hidden"
      style={{ backgroundColor: "#080B0F" }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255,77,61,0.07) 0%, transparent 70%)",
        }}
      />
      <div className="relative max-w-3xl mx-auto text-center">
        <FadeSection>
          <h2
            className="font-display font-bold leading-tight mb-8"
            style={{ fontSize: "clamp(52px, 8vw, 100px)" }}
          >
            <span className="text-cream">Stop guessing.</span>
            <br />
            <span className="text-cream">Start </span>
            <span className="text-coral">knowing.</span>
          </h2>
          <p className="text-lg text-cream/45 mb-10 max-w-md mx-auto leading-relaxed">
            Join the founders who finally know what their people cost.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <Link
              href="/signup"
              className="w-full sm:w-auto text-center font-semibold bg-coral text-white px-8 py-4 rounded-xl text-base hover:opacity-90 transition-opacity"
              style={{ boxShadow: "0 8px 40px rgba(255,77,61,0.25)" }}
            >
              Start free — 14 days, no card
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto text-center border border-white/[0.12] text-cream/60 px-8 py-4 rounded-xl text-base hover:border-white/25 hover:text-cream transition-all"
            >
              Book a demo
            </Link>
          </div>
          <p className="text-sm text-cream/25">
            HMRC compliant · Flat fee · Cancel anytime
          </p>
        </FadeSection>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function FooterSection() {
  const columns = [
    {
      label: "Product",
      links: ["Dashboard", "Payroll", "Benefits", "Benchmarking", "Ada", "Olive"],
      hrefs: ["#", "#", "#", "#", "#", "#"],
    },
    {
      label: "Company",
      links: ["About", "Pricing", "For Accountants", "Blog", "Careers"],
      hrefs: ["#", "#pricing", "#accountants", "#", "#"],
    },
    {
      label: "Legal",
      links: ["Privacy", "Terms", "GDPR", "Security"],
      hrefs: ["#", "#", "#", "#"],
    },
  ];

  return (
    <footer
      className="border-t border-white/[0.06] py-16 px-4"
      style={{ backgroundColor: "#080B0F" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
                <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
                  <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
                </svg>
              </div>
              <span className="font-display font-bold text-sm text-cream">Paply</span>
            </Link>
            <p className="text-xs text-cream/30 leading-relaxed mb-5 max-w-[180px]">
              The financial OS for your people.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="w-8 h-8 rounded-lg border border-white/[0.07] flex items-center justify-center text-cream/30 hover:text-cream hover:border-white/20 transition-colors"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-lg border border-white/[0.07] flex items-center justify-center text-cream/30 hover:text-cream hover:border-white/20 transition-colors"
                aria-label="Twitter / X"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.label}>
              <p className="text-xs font-semibold text-cream/40 uppercase tracking-widest mb-4">
                {col.label}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((link, i) => (
                  <li key={link}>
                    <Link
                      href={col.hrefs[i]}
                      className="text-sm text-cream/40 hover:text-cream/70 transition-colors"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.06] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-cream/25">
            © 2026 Paply Ltd · Registered in England &amp; Wales · Made with ☕ in Lisbon
          </p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-green/8 border border-green/15 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green" />
              <span className="text-[10px] text-green/80">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="font-sans" style={{ backgroundColor: "#080B0F" }}>
      <NavBar />
      <HeroSection />
      <SocialProofBar />
      <ProblemSection />
      <FeaturesSection />
      <AdaSection />
      <OliveSection />
      <TheNumberSection />
      <PricingSection />
      <AccountantsSection />
      <FinalCTASection />
      <FooterSection />
    </div>
  );
}
