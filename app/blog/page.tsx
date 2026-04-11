import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "@/content/blog";
import { ArrowRight, Clock, Tag } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — Payroll, HR & People Cost Insights for UK SMEs",
  description:
    "Practical guides on UK payroll compliance, salary benchmarking, employee benefits, and NI savings for small business founders and operators.",
};

function categoryColour(category: string) {
  if (category === "Payroll") return { bg: "bg-coral/10", text: "text-coral", border: "border-coral/20" };
  return { bg: "bg-green/10", text: "text-green", border: "border-green/20" };
}

export default function BlogPage() {
  const sorted = [...posts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const [featured, ...rest] = sorted;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#080B0F" }}>
      {/* Header */}
      <div className="border-b border-white/[0.06]" style={{ backgroundColor: "#111418" }}>
        <div className="max-w-5xl mx-auto px-4 py-16 sm:py-24">
          <Link href="/" className="inline-flex items-center gap-2 text-cream/60 hover:text-cream transition-colors text-sm font-medium mb-8">
            ← Back to Paply
          </Link>
          <div className="border-l-4 border-coral pl-5 mb-6">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">Paply Blog</p>
          </div>
          <h1 className="font-display font-bold text-cream leading-tight mb-4" style={{ fontSize: "clamp(32px, 5vw, 56px)", letterSpacing: "-0.03em" }}>
            People. Payroll. Profit.
          </h1>
          <p className="text-lg text-cream/50 max-w-xl leading-relaxed">
            Practical guides for UK founders and operators on payroll compliance, salary benchmarking, employee benefits, and getting more from your people budget.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16">
        {/* Featured post */}
        {featured && (
          <div className="mb-16">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-cream/30 mb-6">Latest</p>
            <Link href={`/blog/${featured.slug}`} className="group block rounded-[20px] border border-white/[0.07] hover:border-white/[0.14] transition-all overflow-hidden" style={{ backgroundColor: "#111418" }}>
              <div className="p-8 md:p-10">
                <div className="flex items-center gap-3 mb-5">
                  {(() => {
                    const c = categoryColour(featured.category);
                    return (
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${c.bg} ${c.text} ${c.border}`}>
                        <Tag size={10} />{featured.category}
                      </span>
                    );
                  })()}
                  <span className="flex items-center gap-1.5 text-xs text-cream/30">
                    <Clock size={10} />{featured.readingTime}
                  </span>
                  <span className="text-xs text-cream/25">
                    {new Date(featured.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                  </span>
                </div>
                <h2 className="font-display font-bold text-cream text-2xl md:text-3xl leading-tight mb-4 group-hover:text-coral/90 transition-colors" style={{ letterSpacing: "-0.02em" }}>
                  {featured.title}
                </h2>
                <p className="text-base text-cream/50 leading-relaxed mb-6 max-w-2xl">
                  {featured.description}
                </p>
                <span className="inline-flex items-center gap-2 text-coral text-sm font-semibold group-hover:gap-3 transition-all">
                  Read article <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          </div>
        )}

        {/* Rest of posts */}
        <div className="grid sm:grid-cols-2 gap-5">
          {rest.map((post) => {
            const c = categoryColour(post.category);
            return (
              <Link key={post.slug} href={`/blog/${post.slug}`}
                className="group rounded-[20px] border border-white/[0.07] hover:border-white/[0.14] transition-all p-7 flex flex-col"
                style={{ backgroundColor: "#111418" }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${c.bg} ${c.text} ${c.border}`}>
                    <Tag size={9} />{post.category}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-cream/30">
                    <Clock size={9} />{post.readingTime}
                  </span>
                </div>
                <h3 className="font-display font-bold text-cream text-lg leading-tight mb-3 group-hover:text-coral/90 transition-colors" style={{ letterSpacing: "-0.02em" }}>
                  {post.title}
                </h3>
                <p className="text-sm text-cream/45 leading-relaxed flex-1 mb-5">
                  {post.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-cream/25">
                    {new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <span className="text-coral text-xs font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    Read <ArrowRight size={11} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-20 rounded-[20px] border border-white/[0.07] p-8 md:p-10 text-center" style={{ backgroundColor: "#111418" }}>
          <div className="border-l-4 border-coral pl-4 inline-block text-left mb-6">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">Free tool</p>
          </div>
          <h3 className="font-display font-bold text-cream text-2xl mb-3" style={{ letterSpacing: "-0.02em" }}>
            See your true people cost
          </h3>
          <p className="text-cream/50 text-sm mb-6 max-w-md mx-auto leading-relaxed">
            Use the Paply People Cost Calculator to see your total employment cost, NI savings opportunity, and turnover risk — in under 2 minutes.
          </p>
          <Link href="/intelligence"
            className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-6 py-3 rounded-full text-sm hover:opacity-90 transition-opacity"
            style={{ boxShadow: "0 6px 24px rgba(255,77,61,0.25)" }}>
            Open the calculator →
          </Link>
        </div>
      </div>
    </div>
  );
}
