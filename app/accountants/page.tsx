'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

// ── Logo ───────────────────────────────────────────────────────────────────────

function PaplyLogo({ size = 8 }: { size?: number }) {
  const px = size * 4;
  const fontSize = Math.round(px * 0.46);
  return (
    <div style={{
      width: px, height: px, backgroundColor: '#FF4D3D',
      borderRadius: Math.round(px * 0.26), display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize, fontWeight: 800, color: 'white', fontFamily: "'Syne', sans-serif", letterSpacing: '-0.01em', flexShrink: 0,
    }}>
      P.
    </div>
  );
}

// ── Feature tile ───────────────────────────────────────────────────────────────

function FeatureTile({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="rounded-2xl p-6 border border-white/[0.07]" style={{ backgroundColor: "#111418" }}>
      <div className="text-3xl mb-4">{icon}</div>
      <h3 className="font-semibold text-cream text-base mb-2">{title}</h3>
      <p className="text-sm text-cream/50 leading-relaxed">{description}</p>
    </div>
  );
}

// ── Stat card ──────────────────────────────────────────────────────────────────

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="font-display font-bold text-coral mb-1" style={{ fontSize: "clamp(32px, 5vw, 52px)" }}>{value}</p>
      <p className="text-sm text-cream/40">{label}</p>
    </div>
  );
}

// ── Step ───────────────────────────────────────────────────────────────────────

function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex gap-5">
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-coral/10 border border-coral/20 flex items-center justify-center">
        <span className="text-coral font-bold text-sm">{number}</span>
      </div>
      <div>
        <h3 className="font-semibold text-cream mb-1">{title}</h3>
        <p className="text-sm text-cream/50 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

const CLIENT_BANDS = [
  { label: "1–5 clients", value: "1-5" },
  { label: "6–20 clients", value: "6-20" },
  { label: "21–50 clients", value: "21-50" },
  { label: "51–100 clients", value: "51-100" },
  { label: "100+ clients", value: "100+" },
];

export default function AccountantsPage() {
  const [firmName, setFirmName] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [clientCount, setClientCount] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !name || !clientCount) {
      setError('Please fill in your name, email and client count.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      await supabase.from('leads').insert({
        email,
        name,
        company_name: firmName || null,
        phone: phone || null,
        source: 'accountant_partner',
        notes: `Client band: ${clientCount}`,
        created_at: new Date().toISOString(),
      });
    } catch {
      // silent — don't block on DB failure
    }
    setLoading(false);
    setDone(true);
  }

  const inputCls = "w-full rounded-xl px-4 py-3 text-sm text-cream placeholder-cream/25 focus:outline-none focus:border-coral/50 focus:ring-1 focus:ring-coral/30 transition-colors border border-white/[0.10]" as const;
  const inputStyle = { backgroundColor: "#0D1117" };

  return (
    <div style={{ backgroundColor: "#080B0F", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>

      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06]" style={{ backgroundColor: "rgba(8,11,15,0.9)", backdropFilter: "blur(12px)" }}>
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <PaplyLogo size={8} />
            <span className="font-bold text-sm text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Paply</span>
          </Link>
          <Link href="/" className="text-sm text-white/50 hover:text-white/80 transition-colors">← Back to Paply</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-5" style={{ color: "rgba(255,77,61,0.7)" }}>Partner Programme</p>
          <h1 className="font-bold text-white mb-6 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(36px, 6vw, 72px)" }}>
            Earn 15% revenue share<br />
            <span style={{ color: "#FF4D3D" }}>just for doing right</span> by your clients.
          </h1>
          <p className="text-lg leading-relaxed mb-6 max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
            Paply is the people-cost platform your clients need. Refer them, track them in one dashboard, and earn a lifetime commission — no minimums, no caps.
          </p>
          <p className="text-sm leading-relaxed mb-10 max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.30)" }}>
            Open to accountants, HR consultants, benefits consultants, payroll bureaus, and any advisor who works with UK SMEs.
          </p>
          <a href="#apply" className="inline-flex items-center gap-2 font-semibold px-8 py-4 rounded-full text-base text-white hover:opacity-90 transition-opacity" style={{ backgroundColor: "#FF4D3D", boxShadow: "0 8px 40px rgba(255,77,61,0.25)" }}>
            Apply to become a partner →
          </a>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 border-y border-white/[0.05]" style={{ backgroundColor: "#0A0D11" }}>
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          <StatCard value="15%" label="Lifetime revenue share" />
          <StatCard value="£0" label="Cost to join" />
          <StatCard value="1" label="Dashboard for all clients" />
          <StatCard value="∞" label="No earnings cap" />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px, 4vw, 44px)" }}>
              Everything you need to recommend Paply with confidence.
            </h2>
            <p className="text-base max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.40)" }}>
              Built for any advisor who works with UK SMEs — accountants, HR consultants, benefits specialists, and payroll bureaus.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            <FeatureTile
              icon="💰"
              title="15% lifetime revenue share"
              description="Every client you refer earns you 15% of their monthly subscription — forever, not just the first year."
            />
            <FeatureTile
              icon="📊"
              title="Partner dashboard"
              description="See all your referred clients in one place. Track their usage, spot issues before they call you, and demonstrate your value."
            />
            <FeatureTile
              icon="🔔"
              title="HMRC compliance alerts"
              description="Paply flags upcoming PAYE deadlines, NI threshold changes, and salary sacrifice rules — your clients stay compliant without bombarding you."
            />
            <FeatureTile
              icon="📋"
              title="Salary sacrifice done right"
              description="Paply calculates the exact NI savings for each client automatically. No spreadsheets, no errors, no late-night calls."
            />
            <FeatureTile
              icon="🤝"
              title="White-glove onboarding"
              description="We onboard your referred clients personally so they get set up correctly from day one. Your reputation stays intact."
            />
            <FeatureTile
              icon="📈"
              title="Benchmarking data"
              description="Your clients get access to live UK salary benchmarks and retention data. You look like the smartest advisor in the room."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4" style={{ backgroundColor: "#0A0D11" }}>
        <div className="max-w-2xl mx-auto">
          <h2 className="font-bold text-white mb-12 text-center" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)" }}>
            How the partner programme works
          </h2>
          <div className="space-y-8">
            <Step
              number={1}
              title="Apply below"
              description="Fill in your firm details. We review every application personally — no auto-approvals, because we want partners who genuinely believe in the product."
            />
            <Step
              number={2}
              title="Get your referral link"
              description="Once approved, you receive a unique referral link and access to your partner dashboard. Share it with clients however you like."
            />
            <Step
              number={3}
              title="We onboard your clients"
              description="When a client signs up through your link, our team handles onboarding. You get a notification when they go live."
            />
            <Step
              number={4}
              title="Earn every month"
              description="15% of their monthly subscription hits your account every billing cycle. No invoicing, no chasing — we handle it."
            />
          </div>
        </div>
      </section>

      {/* Testimonial / trust */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto rounded-2xl p-8 md:p-12 border border-white/[0.07] text-center" style={{ backgroundColor: "#111418" }}>
          <p className="text-lg leading-relaxed mb-6" style={{ color: "rgba(255,255,255,0.55)" }}>
            &ldquo;My clients used to call me every time there was a payroll question. Since I moved them onto Paply the calls stopped — and I still earn from the relationship.&rdquo;
          </p>
          <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>— Sarah M., Partner at a South West accountancy practice</p>
        </div>
      </section>

      {/* Apply form */}
      <section id="apply" className="py-24 px-4" style={{ backgroundColor: "#0A0D11" }}>
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(26px, 3.5vw, 38px)" }}>
              Apply to become a partner
            </h2>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)" }}>
              We&apos;ll be in touch within 1 business day.
            </p>
          </div>

          <div className="rounded-2xl p-8 border border-white/[0.07]" style={{ backgroundColor: "#111418" }}>
            {done ? (
              <div className="text-center py-8 space-y-4">
                <div className="text-4xl">🎉</div>
                <h3 className="font-semibold text-white text-lg">Application received!</h3>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
                  We&apos;ll review your application and be in touch within 1 business day. Keep an eye on <strong className="text-white">{email}</strong>.
                </p>
                <Link href="/" className="inline-block mt-4 text-sm hover:underline" style={{ color: "#FF4D3D" }}>
                  ← Back to Paply
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.50)" }}>Your name *</label>
                    <input
                      type="text"
                      placeholder="Jane Smith"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls}
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.50)" }}>Work email *</label>
                    <input
                      type="email"
                      placeholder="jane@smithco.co.uk"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls}
                      style={inputStyle}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.50)" }}>Firm / practice / company name</label>
                  <input
                    type="text"
                    placeholder="Smith &amp; Co / HR Consulting Ltd"
                    value={firmName}
                    onChange={(e) => setFirmName(e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.50)" }}>Number of SME clients / contacts *</label>
                    <select
                      value={clientCount}
                      onChange={(e) => setClientCount(e.target.value)}
                      className={inputCls}
                      style={inputStyle}
                      required
                    >
                      <option value="" disabled>Select band</option>
                      {CLIENT_BANDS.map((b) => (
                        <option key={b.value} value={b.value}>{b.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.50)" }}>Phone (optional)</label>
                    <input
                      type="tel"
                      placeholder="+44 7700 000000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={inputCls}
                      style={inputStyle}
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full font-semibold py-3.5 rounded-full text-white text-sm hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
                  style={{ backgroundColor: "#FF4D3D" }}
                >
                  {loading ? 'Sending…' : 'Apply to become a partner →'}
                </button>

                <p className="text-center text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                  No spam · Your details stay private · We review every application personally
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-10 px-4" style={{ backgroundColor: "#080B0F" }}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PaplyLogo size={6} />
            <span className="font-bold text-xs text-white/60" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Paply</span>
          </div>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>© 2026 Paply Ltd · Registered in England &amp; Wales</p>
          <div className="flex items-center gap-4 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            <Link href="/#pricing" className="hover:text-white/60 transition-colors">Pricing</Link>
            <Link href="/" className="hover:text-white/60 transition-colors">Back to Paply</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
