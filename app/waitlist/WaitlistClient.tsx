"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

export default function WaitlistClient() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: insertErr } = await supabase.from("leads").insert({
        email: email.trim().toLowerCase(),
        source: "waitlist",
        funnel_stage: "new",
      });

      if (insertErr && !insertErr.message.includes("duplicate")) {
        setError("Something went wrong. Try again.");
        setLoading(false);
        return;
      }

      // Notify Jack
      fetch("/api/leads/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          company_name: "—",
          headcount: "—",
          role: "—",
          industry: "—",
          phone: "—",
          source: "waitlist",
        }),
      }).catch(() => {});

      setSubmitted(true);

      // Get rough count for social proof
      const { count: c } = await supabase
        .from("leads")
        .select("id", { count: "exact", head: true });
      if (c) setCount(c);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "#F1EDE4",
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* ── Nav ───────────────────────────────────────────── */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-6">
        <Link href="/" className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: "#FF4D3D" }}
          >
            <span className="text-white font-bold text-base" style={{ fontFamily: "'Playfair Display', serif" }}>
              P
            </span>
          </div>
          <span
            className="text-lg font-bold"
            style={{ color: "#0A0A0A", fontFamily: "'Playfair Display', serif" }}
          >
            Paply
          </span>
        </Link>
        <Link
          href="/"
          className="text-sm hover:opacity-70 transition-opacity"
          style={{ color: "rgba(10,10,10,0.5)" }}
        >
          ← Back to site
        </Link>
      </nav>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section
        className="px-6 md:px-12"
        style={{ paddingTop: "clamp(80px, 12vw, 160px)", paddingBottom: "clamp(64px, 10vw, 120px)" }}
      >
        <div className="max-w-[1100px] mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 900,
              fontStyle: "italic",
              fontSize: "clamp(48px, 7vw, 88px)",
              lineHeight: 1.05,
              color: "#0A0A0A",
              letterSpacing: "-0.02em",
            }}
          >
            One platform.
            <br />
            Every tool.
            <br />
            A tenth of the price.
          </motion.h1>

          {/* Thin rule */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{
              width: 80,
              height: 1,
              backgroundColor: "#0A0A0A",
              margin: "48px 0",
              transformOrigin: "left",
            }}
          />

          {/* Subline 1 */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontStyle: "italic",
              fontSize: "clamp(24px, 3vw, 36px)",
              lineHeight: 1.15,
              color: "#0A0A0A",
              marginBottom: 24,
            }}
          >
            Payroll. Benefits. Benchmarking. AI.
          </motion.p>

          {/* Subline 2 */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontWeight: 400,
              fontSize: 18,
              lineHeight: 1.55,
              color: "rgba(10,10,10,0.75)",
              maxWidth: 560,
              marginBottom: 48,
            }}
          >
            Built for UK founders tired of paying five companies for
            software that doesn&apos;t talk.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
          >
            {submitted ? (
              <div>
                <div
                  className="inline-flex items-center gap-3 rounded px-8 py-4"
                  style={{ backgroundColor: "#0A0A0A" }}
                >
                  <span className="text-xl">✓</span>
                  <span
                    className="text-base font-medium"
                    style={{ color: "#F1EDE4" }}
                  >
                    You&apos;re on the list
                  </span>
                </div>
                <p
                  className="mt-4"
                  style={{
                    fontStyle: "italic",
                    fontSize: 14,
                    color: "rgba(10,10,10,0.5)",
                  }}
                >
                  We&apos;ll be in touch soon.
                  {count && count > 1 && (
                    <span>
                      {" "}
                      You&apos;re #{count} to join.
                    </span>
                  )}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col sm:flex-row gap-3 max-w-md">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    required
                    className="flex-1 rounded px-4 py-4 text-base outline-none"
                    style={{
                      backgroundColor: "rgba(10,10,10,0.06)",
                      color: "#0A0A0A",
                      border: "1px solid rgba(10,10,10,0.1)",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded px-8 py-4 text-base font-medium transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
                    style={{
                      backgroundColor: "#0A0A0A",
                      color: "#F1EDE4",
                      borderRadius: 4,
                    }}
                  >
                    {loading ? "Joining…" : "Join the waiting list →"}
                  </button>
                </div>
                {error && (
                  <p className="mt-3 text-sm" style={{ color: "#FF4D3D" }}>
                    {error}
                  </p>
                )}
                <p
                  className="mt-3"
                  style={{
                    fontStyle: "italic",
                    fontSize: 14,
                    color: "rgba(10,10,10,0.5)",
                  }}
                >
                  Early members get founding pricing locked in for life.
                </p>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── What you get ──────────────────────────────────── */}
      <section className="px-6 md:px-12 pb-24">
        <div className="max-w-[1100px] mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px"
              style={{ backgroundColor: "rgba(10,10,10,0.08)", borderRadius: 8, overflow: "hidden" }}
            >
              {[
                {
                  title: "Payroll",
                  desc: "HMRC-compliant UK payroll. RTI, pensions, payslips — processed, not just calculated.",
                },
                {
                  title: "Benefits",
                  desc: "Health insurance, cycle-to-work, EV schemes, EAP. One marketplace, no broker.",
                },
                {
                  title: "Benchmarking",
                  desc: "Know if you're overpaying or underpaying. Real salary data by role, region, and industry.",
                },
                {
                  title: "AI assistant",
                  desc: "Ask Ada anything about UK employment law, NI thresholds, or statutory pay. Instant answers.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-8"
                  style={{ backgroundColor: "#F1EDE4" }}
                >
                  <p
                    className="mb-3"
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontWeight: 700,
                      fontStyle: "italic",
                      fontSize: 22,
                      color: "#0A0A0A",
                    }}
                  >
                    {item.title}
                  </p>
                  <p
                    style={{
                      fontSize: 14,
                      lineHeight: 1.6,
                      color: "rgba(10,10,10,0.6)",
                    }}
                  >
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer
        className="px-6 md:px-12 py-8 flex flex-col md:flex-row items-center justify-between gap-4"
        style={{
          borderTop: "1px solid rgba(10,10,10,0.08)",
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: "#FF4D3D" }}
          >
            <span className="text-white font-bold text-[10px]" style={{ fontFamily: "'Playfair Display', serif" }}>
              P
            </span>
          </div>
          <span style={{ fontSize: 12, color: "rgba(10,10,10,0.35)" }}>
            © 2026 Paply Ltd
          </span>
        </div>
        <div className="flex items-center gap-6" style={{ fontSize: 12, color: "rgba(10,10,10,0.35)" }}>
          <Link href="/privacy" className="hover:opacity-70 transition-opacity">Privacy</Link>
          <Link href="/terms" className="hover:opacity-70 transition-opacity">Terms</Link>
          <a href="mailto:hello@paply.io" className="hover:opacity-70 transition-opacity">hello@paply.io</a>
        </div>
      </footer>
    </div>
  );
}
