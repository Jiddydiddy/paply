"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Stats { totalCustomers: number; mrr: number; totalLeads: number; demosBooked: number; }

interface Partner {
  id: string; partner_name: string; category: string; revenue_model: string;
  status: string; notes: string; last_updated: string;
}

interface Props { initialStats: Stats; partners: Partner[]; founderNotes: string; }

type ItemStatus = "done" | "in_progress" | "up_next" | "backlog" | "blocked";
type Category = "Product" | "Sales" | "Marketing" | "Legal" | "Partnership" | "Strategy";

interface RoadmapItem { title: string; desc: string; status: ItemStatus; category: Category; }

const STATUS_BADGE: Record<ItemStatus, { label: string; cls: string }> = {
  done: { label: "Done ✓", cls: "bg-green-dim text-green border-green/20" },
  in_progress: { label: "In Progress", cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  up_next: { label: "Up Next", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  backlog: { label: "Backlog", cls: "bg-surface-hover text-cream-muted border-surface-border" },
  blocked: { label: "Blocked", cls: "bg-red-500/10 text-red-400 border-red-500/20" },
};

const CAT_COLORS: Record<Category, string> = {
  Product: "text-coral", Sales: "text-green", Marketing: "text-blue-400",
  Legal: "text-yellow-400", Partnership: "text-purple-400", Strategy: "text-amber-400",
};

const PARTNER_STATUSES = ["not_contacted", "email_sent", "in_conversation", "agreement_reached", "live"] as const;
const PARTNER_STATUS_LABELS: Record<string, string> = {
  not_contacted: "Not contacted", email_sent: "Email sent",
  in_conversation: "In conversation", agreement_reached: "Agreement reached", live: "Live",
};

// ─── Roadmap data ─────────────────────────────────────────────────────────────

const PHASE_1: RoadmapItem[] = [
  // ── DONE ──
  { title: "Product live at paply.io", desc: "Full employer + employee platform deployed", status: "done", category: "Product" },
  { title: "Employer dashboard + employee app", desc: "Both sides with real data, module gating, approvals", status: "done", category: "Product" },
  { title: "Intelligence calculator with lead capture", desc: "People cost calc → early access form → Supabase", status: "done", category: "Product" },
  { title: "Lead capture → Supabase → /admin/leads CRM", desc: "Full funnel tracking with email notifications", status: "done", category: "Product" },
  { title: "Booking funnel tracking", desc: "Calendly clicked → booking confirmed tracking", status: "done", category: "Product" },
  { title: "Calendly booking section on landing page", desc: "Embedded inline widget with dark theme", status: "done", category: "Product" },
  { title: "Legal: Terms, Privacy, Security pages", desc: "Termly embed + custom security page", status: "done", category: "Legal" },
  { title: "Email system: 10+ templates + all triggers", desc: "Invite/approval/EWA/pension/welcome/feedback/lead notify", status: "done", category: "Product" },
  { title: "Beta badge + 'Now in early access'", desc: "Nav pill, hero mint badge, footer line", status: "done", category: "Marketing" },
  { title: "Branding polish + SEO + blog setup", desc: "Dynamic OG image, favicon, structured data, sitemap", status: "done", category: "Marketing" },
  { title: "Mobile optimisation + PWA manifest", desc: "Hamburger drawer, safe-area, 44px tap targets, standalone PWA", status: "done", category: "Product" },
  { title: "Supabase RLS on all tables", desc: "Org-scoped policies on 15+ tables, service role full access", status: "done", category: "Product" },
  { title: "Resend API key + domain verified", desc: "noreply@paply.io sending live, jack@paply.io lead alerts", status: "done", category: "Product" },
  { title: "getpaply.com purchased + Smartlead warmup", desc: "Cold outreach domain warming up", status: "done", category: "Sales" },
  { title: "Google Workspace email aliases", desc: "hello@, billing@, privacy@, noreply@ on paply.io", status: "done", category: "Product" },
  { title: "Pitch deck (10 slides)", desc: "Problem → Solution → Market → Traction → Ask", status: "done", category: "Sales" },
  { title: "Sales script (5-phase demo guide)", desc: "Discovery → demo → pricing → close → follow-up", status: "done", category: "Sales" },
  { title: "Business plan Phase 1-3", desc: "Revenue model, unit economics, GTM strategy", status: "done", category: "Strategy" },
  { title: "Competitive analysis vs Shapes.co", desc: "Feature comparison + positioning", status: "done", category: "Sales" },
  { title: "Stripe billing (test mode)", desc: "Checkout, webhooks, payment links, customer portal wiring", status: "done", category: "Product" },
  { title: "Employee side real data", desc: "Pay, pensions, EWA, health score — all from live DB", status: "done", category: "Product" },
  { title: "Pension + EWA approval system", desc: "8-phase build: requests, approvals, NMW checker, payroll report, CSV export", status: "done", category: "Product" },
  { title: "Pension provider report", desc: "NEST/People's Pension CSV export with submission tracking", status: "done", category: "Product" },
  { title: "NMW compliance checker", desc: "Apr 2026 rates, blocks salary sacrifice below floor, override with acknowledgement", status: "done", category: "Product" },
  { title: "Magic-link employee invites", desc: "Auto-invite on add, Resend email, admin copy-link fallback", status: "done", category: "Product" },
  { title: "Employee pension tracker + projections", desc: "Workplace + personal pots, DOB input, retirement age slider, 2% growth chart", status: "done", category: "Product" },
  { title: "Employee discounts page", desc: "16 UK brands, search + category filter, click tracking", status: "done", category: "Product" },
  { title: "Benefits CRUD + click tracking", desc: "Admins add custom benefits, engagement snapshot with click-through reporting", status: "done", category: "Product" },
  { title: "Super-admin customer tool", desc: "/admin/customers — module toggles, onboarding, payroll alerts, notes, activity", status: "done", category: "Product" },
  { title: "Feedback widget", desc: "Floating button on all pages, 4 categories, emails hello@paply.io", status: "done", category: "Product" },
  { title: "Financial health scoring", desc: "0-80 score: pension + SS + EWA usage. Olive nudge if score < 50", status: "done", category: "Product" },
  { title: "Portal picker (/choose)", desc: "Employer Dashboard / My Paply dual-role landing page", status: "done", category: "Product" },
  { title: "Google Search Console verified", desc: "Site verification meta tag deployed", status: "done", category: "Marketing" },
  { title: "Internal roadmap page", desc: "Live stats, 3-phase columns, partner tracker, founder notes", status: "done", category: "Product" },
  // ── IN PROGRESS ──
  { title: "ICO registration", desc: "Data protection registration", status: "in_progress", category: "Legal" },
  { title: "Send paply.io to 5 warm contacts", desc: "Initial beta outreach", status: "in_progress", category: "Sales" },
  { title: "Stripe live mode activation", desc: "Business verification + live keys swap", status: "in_progress", category: "Product" },
  // ── UP NEXT ──
  { title: "Dashboard £0 bug fix", desc: "Real NI calculations on dashboard metrics", status: "up_next", category: "Product" },
  { title: "First paying customer", desc: "Target: this month", status: "up_next", category: "Sales" },
  { title: "Clay ICP search built + scored", desc: "UK SMEs 10-250 employees", status: "up_next", category: "Sales" },
  { title: "HeyReach Sequence A launched", desc: "Hospitality + professional services", status: "up_next", category: "Sales" },
];

const PHASE_2: RoadmapItem[] = [
  { title: "Parliament Hill discounts partnership", desc: "White-label employee discounts platform", status: "up_next", category: "Partnership" },
  { title: "Health Assured EAP white-label", desc: "Employee assistance programme integration", status: "up_next", category: "Partnership" },
  { title: "Howden salary sacrifice broker referral", desc: "Cycle, EV, tech scheme setup referrals", status: "up_next", category: "Partnership" },
  { title: "Staffology payroll integration", desc: "Real-time payroll processing API", status: "up_next", category: "Partnership" },
  { title: "HealthHero virtual GP", desc: "On-demand GP consultations for employees", status: "up_next", category: "Partnership" },
  { title: "Accountant partner programme", desc: "15% lifetime revenue share referral model", status: "up_next", category: "Sales" },
  { title: "Referral tracking in platform", desc: "Partner dashboard with revenue attribution", status: "up_next", category: "Product" },
  { title: "Broker lead capture flow", desc: "Salary sacrifice interest → broker handoff", status: "up_next", category: "Product" },
  { title: "IFA referral routing from pension hub", desc: "Employee pension page → vetted IFA matching", status: "up_next", category: "Product" },
  { title: "Cyclescheme / cycle to work", desc: "Salary sacrifice bike scheme integration", status: "backlog", category: "Partnership" },
  { title: "EV salary sacrifice (Octopus EV)", desc: "Electric vehicle leasing via salary sacrifice", status: "backlog", category: "Partnership" },
  { title: "Wagestream EWA payment rails", desc: "Instant Faster Payments for EWA", status: "backlog", category: "Partnership" },
  { title: "Cushon / Smart Pension API", desc: "Auto-enrolment pension provider sync", status: "backlog", category: "Partnership" },
  { title: "LinkedIn ads (£10/day test budget)", desc: "HR manager targeting in key verticals", status: "backlog", category: "Marketing" },
  { title: "Make.com reply classification agent", desc: "Auto-classify cold email replies", status: "backlog", category: "Sales" },
  { title: "Paply Card (Stripe Issuing)", desc: "Employee spending card with real-time controls", status: "backlog", category: "Product" },
  { title: "EF San Francisco application", desc: "Entrepreneur First accelerator", status: "backlog", category: "Strategy" },
  { title: "YC October 2026 application", desc: "Y Combinator W27 batch", status: "backlog", category: "Strategy" },
  { title: "Seed raise £150K-£500K CLN", desc: "Convertible loan note from angels/micro-VCs", status: "backlog", category: "Strategy" },
];

const PHASE_3: RoadmapItem[] = [
  { title: "Staffology full payroll bureau", desc: "End-to-end payroll processing for clients", status: "backlog", category: "Product" },
  { title: "Benchmarking data subscription", desc: "Anonymised salary data product", status: "backlog", category: "Product" },
  { title: "Accountant portal licence fee", desc: "White-label portal for accountancy firms", status: "backlog", category: "Product" },
  { title: "UK SME benchmarking dataset", desc: "500+ customers powering real benchmarks", status: "backlog", category: "Product" },
  { title: "FCA authorisation", desc: "Payment institution licence for EWA", status: "backlog", category: "Legal" },
  { title: "Series A raise £1-3M", desc: "Institutional round for scaling", status: "backlog", category: "Strategy" },
  { title: "US market research", desc: "Leveraging NYC timezone for US GTM", status: "backlog", category: "Strategy" },
  { title: "Paply Pay (instant EWA via Modulr)", desc: "Real-time wage access payments", status: "backlog", category: "Product" },
  { title: "Enterprise white-label deals", desc: "Large employer custom deployments", status: "backlog", category: "Sales" },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function RoadmapClient({ initialStats, partners: initPartners, founderNotes: initNotes }: Props) {
  const [stats, setStats] = useState(initialStats);
  const [partners, setPartners] = useState(initPartners);
  const [notes, setNotes] = useState(initNotes);
  const [notesSaved, setNotesSaved] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refresh stats every 60s
  useEffect(() => {
    const interval = setInterval(() => {
      fetch("/api/roadmap/stats").then((r) => r.json()).then(setStats).catch(() => {});
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Autosave notes
  const saveNotes = useCallback((content: string) => {
    setNotesSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      fetch("/api/roadmap/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      }).then(() => setNotesSaved(true)).catch(() => {});
    }, 2000);
  }, []);

  function handleNotesChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setNotes(e.target.value);
    saveNotes(e.target.value);
  }

  async function updatePartnerStatus(id: string, status: string) {
    setPartners((prev) => prev.map((p) => p.id === id ? { ...p, status } : p));
    await fetch("/api/roadmap/partner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  }

  return (
    <div className="min-h-screen bg-background text-cream">
      {/* Nav */}
      <nav className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-surface-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-coral rounded-lg flex items-center justify-center"><span className="text-white font-bold text-xs">P</span></div>
          <span className="font-display font-bold text-sm text-cream">Paply</span>
          <span className="text-[10px] text-cream-muted ml-2 uppercase tracking-widest">Internal Roadmap</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="Total customers" value={String(stats.totalCustomers)} />
          <Stat label="MRR estimate" value={`£${stats.mrr.toLocaleString()}`} accent="coral" />
          <Stat label="Leads captured" value={String(stats.totalLeads)} />
          <Stat label="Demos booked" value={String(stats.demosBooked)} accent="green" />
        </div>

        {/* Weekly focus */}
        <div className="rounded-xl p-5 border-l-4 border-coral" style={{ backgroundColor: "#0D1117" }}>
          <p className="text-xs font-bold text-coral uppercase tracking-widest mb-3">This week&apos;s 3 priorities</p>
          <ol className="space-y-2">
            <li className="flex items-start gap-3 text-sm text-cream"><span className="text-coral font-bold">1.</span> Send 5 warm contact LinkedIn messages daily</li>
            <li className="flex items-start gap-3 text-sm text-cream"><span className="text-coral font-bold">2.</span> Launch HeyReach hospitality campaign</li>
            <li className="flex items-start gap-3 text-sm text-cream"><span className="text-coral font-bold">3.</span> Email Parliament Hill, Health Assured, and Howden today</li>
          </ol>
        </div>

        {/* Completed summary */}
        <CompletedSummary items={[...PHASE_1, ...PHASE_2, ...PHASE_3]} />

        {/* Three phase columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <PhaseColumn title="Phase 1 — Foundation" color="coral" items={PHASE_1} />
          <PhaseColumn title="Phase 2 — Revenue Layer" color="navy" items={PHASE_2} />
          <PhaseColumn title="Phase 3 — Platform" color="muted" items={PHASE_3} />
        </div>

        {/* Partner pipeline */}
        <div>
          <h2 className="text-lg font-bold text-cream mb-4">Partner status tracker</h2>
          <div className="bg-surface border border-surface-border rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Partner", "Category", "Revenue model", "Status", "Notes"].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-[10px] font-medium text-cream-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {partners.map((p) => (
                  <tr key={p.id} className="border-b border-surface-border/50 last:border-0">
                    <td className="px-4 py-2.5 text-cream font-semibold">{p.partner_name}</td>
                    <td className="px-4 py-2.5 text-cream-muted text-xs">{p.category}</td>
                    <td className="px-4 py-2.5 text-cream-muted text-xs font-mono">{p.revenue_model}</td>
                    <td className="px-4 py-2.5">
                      <select
                        value={p.status}
                        onChange={(e) => updatePartnerStatus(p.id, e.target.value)}
                        className="bg-background border border-surface-border rounded px-2 py-1 text-xs text-cream outline-none"
                      >
                        {PARTNER_STATUSES.map((s) => (
                          <option key={s} value={s}>{PARTNER_STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5 text-cream-muted text-xs max-w-[200px] truncate">{p.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Founder notes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-bold text-cream">Founder notes</h2>
            <span className="text-[10px] text-cream-muted">{notesSaved ? "Saved" : "Saving…"}</span>
          </div>
          <textarea
            value={notes}
            onChange={handleNotesChange}
            rows={8}
            placeholder="Dump thoughts, demo feedback, ideas, anything…"
            className="w-full bg-surface border border-surface-border rounded-xl px-4 py-3 text-sm text-cream resize-y outline-none focus:border-coral/40 placeholder:text-cream-muted/50 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CompletedSummary({ items }: { items: RoadmapItem[] }) {
  const done = items.filter((i) => i.status === "done");
  const inProgress = items.filter((i) => i.status === "in_progress");
  const total = items.length;
  const [expanded, setExpanded] = useState(false);

  const byCategory = new Map<Category, number>();
  for (const i of done) {
    byCategory.set(i.category, (byCategory.get(i.category) ?? 0) + 1);
  }

  return (
    <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-surface-hover transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-green">{done.length}</span>
            <span className="text-xs text-cream-muted">completed</span>
          </div>
          <span className="text-cream-muted/40">·</span>
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-yellow-400">{inProgress.length}</span>
            <span className="text-xs text-cream-muted">in progress</span>
          </div>
          <span className="text-cream-muted/40">·</span>
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-cream-muted">{total - done.length - inProgress.length}</span>
            <span className="text-xs text-cream-muted">remaining</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-32 h-2 bg-surface-hover rounded-full overflow-hidden">
            <div className="h-full bg-green rounded-full" style={{ width: `${(done.length / total) * 100}%` }} />
          </div>
          <span className="text-xs text-cream-muted">{Math.round((done.length / total) * 100)}%</span>
          <span className="text-cream-muted text-xs">{expanded ? "▲" : "▼"}</span>
        </div>
      </button>
      {expanded && (
        <div className="border-t border-surface-border px-5 py-4">
          <div className="flex flex-wrap gap-3 mb-4">
            {Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
              <span key={cat} className={`text-[10px] font-semibold ${CAT_COLORS[cat]}`}>
                {cat}: {count}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {done.map((item) => (
              <div key={item.title} className="flex items-start gap-2 py-1.5">
                <span className="text-green text-xs mt-0.5">✓</span>
                <div className="min-w-0">
                  <p className="text-xs text-cream truncate">{item.title}</p>
                  <p className={`text-[9px] ${CAT_COLORS[item.category]}`}>{item.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  const color = accent === "coral" ? "text-coral" : accent === "green" ? "text-green" : "text-cream";
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-4">
      <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-bold font-display ${color}`}>{value}</p>
    </div>
  );
}

function PhaseColumn({ title, color, items }: { title: string; color: "coral" | "navy" | "muted"; items: RoadmapItem[] }) {
  const headerBg = color === "coral" ? "bg-coral" : color === "navy" ? "bg-[#081B50]" : "bg-surface-hover";
  const headerText = color === "muted" ? "text-cream-muted" : "text-white";

  const grouped: Record<ItemStatus, RoadmapItem[]> = { done: [], in_progress: [], up_next: [], backlog: [], blocked: [] };
  for (const item of items) {
    grouped[item.status].push(item);
  }

  const order: ItemStatus[] = ["in_progress", "up_next", "done", "backlog", "blocked"];

  return (
    <div className="bg-surface border border-surface-border rounded-2xl overflow-hidden">
      <div className={`${headerBg} px-4 py-3`}>
        <p className={`text-sm font-bold ${headerText}`}>{title}</p>
      </div>
      <div className="p-3 space-y-2 max-h-[600px] overflow-y-auto">
        {order.map((status) =>
          grouped[status].map((item) => (
            <div key={item.title} className="bg-background border border-surface-border/50 rounded-xl px-3 py-2.5">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-xs font-semibold text-cream leading-snug">{item.title}</p>
                <span className={`text-[8px] font-bold uppercase rounded-full px-1.5 py-0.5 border whitespace-nowrap flex-shrink-0 ${STATUS_BADGE[item.status].cls}`}>
                  {STATUS_BADGE[item.status].label}
                </span>
              </div>
              <p className="text-[10px] text-cream-muted leading-relaxed">{item.desc}</p>
              <p className={`text-[9px] font-semibold mt-1 ${CAT_COLORS[item.category]}`}>{item.category}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
