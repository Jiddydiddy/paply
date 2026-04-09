import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "About Paply — Built for the founders who can't afford to get people wrong",
  description:
    "Paply was built by a founder who watched small businesses lose money, time, and great people to broken payroll and HR tools. We're fixing that.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#080B0F" }}>
      {/* Nav */}
      <div className="border-b border-white/[0.06]" style={{ backgroundColor: "rgba(8,11,15,0.95)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="white" style={{ width: 16, height: 16 }}>
                <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
              </svg>
            </div>
            <span className="font-display font-bold text-base text-cream">Paply</span>
          </Link>
          <Link href="/login" className="text-sm text-cream/60 hover:text-cream transition-colors">
            Sign in →
          </Link>
        </div>
      </div>

      {/* Hero */}
      <div className="max-w-3xl mx-auto px-4 pt-20 pb-16">
        <div className="border-l-4 border-coral pl-5 mb-8">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">Our story</p>
        </div>
        <h1 className="font-display font-bold text-cream leading-tight mb-7" style={{ fontSize: "clamp(36px, 6vw, 68px)", letterSpacing: "-0.03em" }}>
          Built for founders who can&apos;t afford to get people wrong.
        </h1>
        <p className="text-xl text-cream/55 leading-relaxed mb-6">
          Most payroll and HR software was built for enterprises. It&apos;s expensive, complex, and assumes you have an HR department to operate it.
        </p>
        <p className="text-xl text-cream/55 leading-relaxed">
          Paply was built for the founder running a 15-person business who does payroll on Sunday nights, has no idea if their salaries are competitive, and has never thought about salary sacrifice because nobody made it simple enough.
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-white/[0.06]" />

      {/* Problem we're solving */}
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="border-l-4 border-coral pl-5 mb-8">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">The problem</p>
        </div>
        <h2 className="font-display font-bold text-cream text-3xl mb-6 leading-tight" style={{ letterSpacing: "-0.025em" }}>
          UK small businesses are leaving thousands on the table every year.
        </h2>
        <div className="space-y-5 text-base text-cream/60 leading-relaxed">
          <p>
            The average 20-person UK business is leaving <strong className="text-cream font-semibold">£8,000+</strong> per year in unclaimed NI savings, overpaying on recruitment because they don&apos;t know their attrition risk, and losing great people to competitors with marginally better pay.
          </p>
          <p>
            Not because the founders don&apos;t care. Because nobody gave them the tools.
          </p>
          <p>
            Xero does accounting. BambooHR does HR (for £30+/employee/month). Sage does payroll (badly). None of them connect the dots. None of them tell you what your people actually cost, whether your salaries are competitive, or where the savings are.
          </p>
        </div>
      </div>

      {/* What we built */}
      <div className="border-t border-white/[0.06]" style={{ backgroundColor: "#111418" }}>
        <div className="max-w-3xl mx-auto px-4 py-16">
          <div className="border-l-4 border-coral pl-5 mb-8">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">What we built</p>
          </div>
          <h2 className="font-display font-bold text-cream text-3xl mb-6 leading-tight" style={{ letterSpacing: "-0.025em" }}>
            One platform. Total clarity on your people.
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {[
              { label: "Real-time people cost dashboard", desc: "Always know the true cost of your team — not just salaries." },
              { label: "HMRC-compliant payroll", desc: "RTI submissions, auto enrolment, payslips. Done in 20 minutes." },
              { label: "Salary benchmarking", desc: "1,830+ UK companies. Know if you're competitive." },
              { label: "NI savings calculator", desc: "Salary sacrifice opportunities surfaced automatically." },
              { label: "Ada, AI HR assistant", desc: "Employment law, HMRC questions, people situations — answered instantly." },
              { label: "Olive, wellbeing companion", desc: "Mental health, financial wellbeing, and EAP signposting for your team." },
            ].map((item) => (
              <div key={item.label} className="rounded-[20px] border border-white/[0.07] p-5" style={{ backgroundColor: "#0D1117" }}>
                <div className="flex items-start gap-3">
                  <Check size={14} className="text-coral flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-cream mb-1">{item.label}</p>
                    <p className="text-xs text-cream/45 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-cream/40 italic">
            Flat fee pricing. No per-employee charges. Cancel anytime.
          </p>
        </div>
      </div>

      {/* Founder */}
      <div className="border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4 py-16">
          <div className="border-l-4 border-coral pl-5 mb-8">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">The founder</p>
          </div>
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 rounded-full bg-coral/20 border border-coral/30 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-coral">JD</span>
            </div>
            <div>
              <p className="font-display font-bold text-cream text-xl mb-1" style={{ letterSpacing: "-0.02em" }}>Jack Dewhurst</p>
              <p className="text-sm text-cream/40 mb-5">Founder · jack@paply.io</p>
              <div className="space-y-4 text-base text-cream/60 leading-relaxed">
                <p>
                  I built Paply because I watched the same problem play out repeatedly: smart founders building real businesses, totally in the dark about their people costs.
                </p>
                <p>
                  Payroll was a Sunday-night nightmare. Salary benchmarking was a conversation with a recruiter who had an incentive to tell them they were underpaying. NI savings were theoretical — something the accountant mentioned once but never made actionable.
                </p>
                <p>
                  Paply exists to fix this. One platform, one flat fee, and finally — clarity on the numbers that matter.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="border-t border-white/[0.06]" style={{ backgroundColor: "#111418" }}>
        <div className="max-w-3xl mx-auto px-4 py-16">
          <div className="border-l-4 border-coral pl-5 mb-8">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">How we work</p>
          </div>
          <div className="space-y-8">
            {[
              { title: "Simple over clever", body: "If it needs a 30-page user guide, we've failed. Every feature in Paply should be obvious within 30 seconds." },
              { title: "Flat fee, always", body: "Per-employee pricing punishes success. We grow when you grow — not by charging you more for every hire." },
              { title: "Built for the UK", body: "HMRC, auto enrolment, ONS salary data, UK employment law — we're not adapting a US product. We built for Britain." },
              { title: "Honest about what we're not", body: "We're not an enterprise HRIS. We're not a legal firm. We're the simplest, smartest financial OS for your people — and we're very good at that." },
            ].map((v) => (
              <div key={v.title} className="border-l-2 border-white/[0.07] pl-6">
                <h3 className="font-display font-bold text-cream text-lg mb-2" style={{ letterSpacing: "-0.02em" }}>{v.title}</h3>
                <p className="text-base text-cream/55 leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="font-display font-bold text-cream text-3xl mb-4 leading-tight" style={{ letterSpacing: "-0.025em" }}>
            Ready to finally know your numbers?
          </h2>
          <p className="text-cream/50 mb-8 max-w-md mx-auto leading-relaxed">
            Join the founders who finally know what their people cost.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/"
              className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-7 py-3.5 rounded-full text-base hover:opacity-90 transition-opacity"
              style={{ boxShadow: "0 8px 32px rgba(255,77,61,0.25)" }}>
              Get early access
            </Link>
            <Link href="/#book-demo"
              className="inline-flex items-center gap-2 border border-white/[0.12] text-cream/70 px-7 py-3.5 rounded-full text-base hover:border-white/25 hover:text-cream transition-all">
              Book a demo
            </Link>
          </div>
          <p className="mt-6 text-sm text-cream/25">
            Or email directly: <a href="mailto:jack@paply.io" className="text-cream/40 hover:text-cream transition-colors">jack@paply.io</a>
          </p>
        </div>
      </div>
    </div>
  );
}
