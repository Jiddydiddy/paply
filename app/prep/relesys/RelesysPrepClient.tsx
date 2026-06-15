"use client";

import { useState } from "react";
import Link from "next/link";

// ─── Data ────────────────────────────────────────────────────────────────────

const AGENDA = [
  { time: "00:00 — 05:00", part: "Intro", title: "Why I'm here · How I'll structure the next 75 min" },
  { time: "05:00 — 20:00", part: "Part 1", title: "Sales process A → Z" },
  { time: "20:00 — 35:00", part: "Part 2", title: "Approaching a Relesys UK prospect — Greggs" },
  { time: "35:00 — 55:00", part: "Part 3", title: "Scaling Relesys in UK — what the HubSpot data says" },
  { time: "55:00 — 75:00", part: "Open", title: "Discussion + Q&A" },
];

const SALES_PROCESS = [
  {
    q: "What does strong account research look like for you?",
    a: "I open three tabs: the company's last 4 quarters of earnings/press, the LinkedIn org chart (target dept + change in last 12 months), and a Google News scan for trigger events. I write a one-page brief before I touch the phone: top 3 pains they've said out loud, 2 named individuals, 1 hook for an opening line. If I can't write that page, I'm not ready to outreach.",
  },
  {
    q: "How would you approach the first outreach?",
    a: "Multi-channel, personalised, specific. Day 1: LinkedIn connection with a 1-line reason (a trigger, not a pitch). Day 2: a short email referencing a public quote from them or their company. Day 4: voicemail + follow-up email with a relevant 60-sec Loom. Always tied to a hypothesis: 'I think you're feeling X because of Y — am I right?'",
  },
  {
    q: "During the New Business Meeting, what questions would you always ask?",
    a: "Three I never skip: (1) 'What's the cost of doing nothing for another 12 months?' — surfaces real urgency. (2) 'Walk me through how this gets bought — who signs, who blocks, who I should also be talking to?' — uncovers the buying group early. (3) 'What would have to be true at the end of this call for you to want a follow-up?' — co-creates the next step.",
  },
  {
    q: "How do you uncover true pain vs. surface-level interest?",
    a: "Pain has a number attached and a person it hurts. I drill until I get both. 'Engagement is low' isn't pain — 'turnover in our top 20 stores is 78% and each replacement costs the GM 2 days plus £900 training' is pain. If they can't quantify it, I help them — and if they refuse to, that's the surface-level signal.",
  },
  {
    q: "How do you involve internal stakeholders (e.g., Sales Engineer)?",
    a: "Sparingly and intentionally. I bring the SE in once I have a confirmed pain, a champion, and a technical question I can't answer — never as window-dressing on call 1. Before the call I brief them on the persona, the pain, and the one thing I want them to validate. After the call we debrief in 10 min: did we move the deal forward, what's missing, who's next.",
  },
  {
    q: "How do you identify the decision-maker vs. influencers?",
    a: "I ask them, and then I verify with public signals. 'Who else has approved a tool like this in the last year, and how did that get over the line?' tells me how decisions actually move. Then I check LinkedIn for who's posted about strategy/budget — influencers signal, the EB signs.",
  },
  {
    q: "What do you do if your champion isn't the economic buyer?",
    a: "I coach the champion to introduce me to the EB rather than trying to bypass them. I build the business case with the champion in their language, then ask: 'If we ran this conversation with [EB] together, what would be different?' Most champions appreciate being made to look good — so I make it easy for them.",
  },
  {
    q: "What's your approach if the prospect is evaluating competitors?",
    a: "I ask which two they're seriously looking at and why. Then I co-build the eval criteria with them — if you set the rubric, you've already half-won. I lean into the things competitors can't credibly match (twin cases, frontline-specific UX, global rollout proof for Relesys) and openly concede where they're stronger. Trust beats spin.",
  },
  {
    q: "When do you walk away from a deal?",
    a: "Three triggers: (1) no champion after 2 cycles, (2) no quantified pain after discovery, (3) timing/urgency hasn't moved in 30 days. I'd rather close-lost early with a clear retry plan than carry dead weight in pipeline. Honest forecasting is a long-term sales edge.",
  },
  {
    q: "How do you recognise buying signals?",
    a: "Buyers ask 'how' not 'what' — pricing structures, rollout timelines, contract terms, security review. They invite people to the next call without being asked. They forward your business case. They stop pushing back on the demo and start pushing back on the order form. That's when I lean in.",
  },
  {
    q: "How do you ask for the close?",
    a: "I never 'ask for the close' as a separate moment — by then it's too late. I close in stages: each call ends with an agreed next step in writing. When the business case is signed off, I say: 'Based on what we agreed today, our path to a January 1st go-live needs the order form back by 18th December. Shall I send it across this afternoon?'",
  },
  {
    q: "What steps do you take to avoid last-minute surprises?",
    a: "Mutual close plan, shared with the buying group, updated weekly. Legal + security earlier, not later — week 2 of evaluation, not week 8. Every call ends with: 'What could derail this between now and signature?' If they can't think of anything, I push: 'Who in your org could?'",
  },
  {
    q: "Closed-won: What do you do to set up future expansion or renewals?",
    a: "Onboarding is sold, not handed off. I stay on the account through go-live, co-write success metrics with CS, and book a 90-day business review on the calendar before the contract is signed. Expansion comes from the original champion getting promoted — so I invest in them personally.",
  },
];

const WEEK_STRUCTURE = [
  { day: "Monday", focus: "Pipeline review · Stale deal triage", detail: "Run the pipeline with my manager, identify slipping deals, kill or refresh next steps. Block deep-research time for one new account." },
  { day: "Tuesday", focus: "Discovery + business case days", detail: "Cluster meetings on Tue/Wed — protects focus, mental energy is highest. Update HubSpot live during/after each call." },
  { day: "Wednesday", focus: "Discovery + business case days", detail: "Same as Tuesday. End of day: prep for Thursday outbound." },
  { day: "Thursday", focus: "Pure outbound + champion follow-up", detail: "Two-hour outbound block AM. Champion check-ins PM. Mutual close plans updated." },
  { day: "Friday", focus: "Forecasting · Learning · Strategic accounts", detail: "Lock the forecast. Deep work on top 3 strategic accounts. Pick one thing I lost on this week and dissect it." },
];

const PERSONAS = [
  {
    title: "Chief People Officer",
    name: "Jonathan Jowett",
    company: "Greggs plc",
    linkedin: "linkedin.com/in/jonathan-jowett",
    why: "Owns the people P&L for ~32,500 frontline staff. Engagement, retention, and frontline training compliance are his board KPIs. Previous CPO Roisin Currie became CEO — internal proof that the people lens shapes Greggs strategy.",
    hook: "Greggs' 2025 annual report flagged 'colleague retention investment' as a Top-5 priority. Anchor on retention £-cost, not engagement.",
    role: "Champion + likely Economic Buyer",
  },
  {
    title: "Retail Operations Director",
    name: "Tony Rowson (or current incumbent)",
    company: "Greggs plc",
    linkedin: "linkedin.com/in/tonyrowson",
    why: "Owns the 2,500+ store network and operational compliance. Feels the day-to-day cost of broken comms, missed promos, food-safety training gaps. Will judge Relesys on uptime, time-to-rollout, and store-manager UX — not on theory.",
    hook: "Recent expansion (target 3,500 stores by 2028) means the comms + training stack has to scale 40% in 3 years. Status quo doesn't.",
    role: "Technical Buyer + Power User",
  },
  {
    title: "Chief Digital Officer",
    name: "Tony Hoggett (or current digital lead)",
    company: "Greggs plc",
    linkedin: "linkedin.com/in/tonyhoggett",
    why: "Greggs already runs a customer-facing app (Greggs Rewards, 22M+ downloads). Mobile literacy is high. CDO understands the platform play and can co-sponsor the IT/security side with the CPO.",
    hook: "If customers get a world-class app, why don't the 32K colleagues who serve them? Mirror argument — hard to dismiss.",
    role: "Influencer + IT sponsor",
  },
];

const ICP_FIT_REASONS = [
  "Pure frontline workforce — ~32,500 in-store colleagues, exactly Relesys' wedge",
  "Hospitality + retail hybrid — fits both Relesys ICP slices",
  "2,500+ UK stores → scale that makes a per-location pricing model meaningful",
  "Public commitment to colleague engagement (Sunday Times Top 25 employer 2024)",
  "Already mobile-first with customers — culturally ready for a colleague app",
  "Direct twin case: Dunkin' (existing Relesys customer) — same QSR frontline shape",
  "Growth narrative (3,500 stores by 2028) forces the L&D + comms stack to scale",
  "CEO Roisin Currie was previously CPO — people lens has board sponsorship",
];

const REFERENCES = [
  { name: "Dunkin'", reason: "Direct QSR twin — multi-site frontline, training-heavy, mobile-native app pattern. Strongest single reference for Greggs." },
  { name: "Specsavers", reason: "UK-headquartered, ~2,500 stores, retail compliance-heavy. Geographic + operational proof point." },
  { name: "Salling Group", reason: "Largest grocer in Denmark — proves rollout discipline at scale (1,500+ stores)." },
  { name: "GANNI", reason: "Premium UK-relevant retail brand — proves Relesys works for design-led culture, not just ops-heavy ones." },
];

const ATTACK_PLAN = [
  { step: "Week 1", action: "Multi-thread entry", detail: "CDO via mobile/digital angle (warm), parallel email to CPO referencing 2025 retention KPI. LinkedIn connection with Ops Director — no pitch." },
  { step: "Week 2-3", action: "Trigger discovery", detail: "Goal: 30-min call with CPO. Land questions: cost of frontline turnover, training compliance gap, time spent on store comms." },
  { step: "Week 3-4", action: "Quantified pain memo", detail: "Co-author a 1-page memo with champion: 'What 32,500 engaged colleagues is worth' — turnover £/yr, training hours saved." },
  { step: "Week 4-6", action: "Technical validation", detail: "SE-led demo for Ops + IT. Single-store pilot scope agreed. Twin case: Dunkin' deck shared." },
  { step: "Week 6-8", action: "Business case + EB call", detail: "Mutual close plan signed by champion. Joint call with CFO/CEO. Pilot KPIs agreed: 50-store, 8-week, measure engagement + comms reach." },
  { step: "Week 8-12", action: "Pilot → expansion", detail: "Pilot rollout, weekly readouts. End of pilot: success criteria met → enterprise contract, full UK rollout 2026/27." },
];

// HubSpot data — UK slice
const UK_STATS = {
  total: 58,
  won: 3,
  lost: 31,
  open: 24,
  winRate: "8.8%",
  avgWonEur: 23939,
  avgLostEur: 134851,
  avgOpenEur: 43994,
  openPipelineEur: 747897,
  totalAllDeals: 1620,
  ukShare: "3.6%",
};

const LOST_REASONS = [
  { reason: "Doesn't see value / didn't realise value", count: 7, share: "23%", note: "Top reason. Messaging problem." },
  { reason: "Inherited bad deal — closed out", count: 4, share: "13%", note: "Hygiene." },
  { reason: "Unknown / needs more research", count: 4, share: "13%", note: "Process gap." },
  { reason: "Ghosted / cannot reach contact", count: 2, share: "6%", note: "Champion never landed." },
  { reason: "Did not prioritise (timing)", count: 2, share: "6%", note: "No 'why now'." },
  { reason: "Missing features / services", count: 2, share: "6%", note: "Product fit issue." },
  { reason: "Other", count: 10, share: "33%", note: "Mixed." },
];

const STAGE_BEFORE_LOST = [
  { stage: "Pipeline Generation", count: 22, share: "71%", red: true },
  { stage: "Discovery", count: 3, share: "10%" },
  { stage: "Go/No-go", count: 2, share: "6%" },
  { stage: "Qualified", count: 2, share: "6%" },
  { stage: "Proof", count: 1, share: "3%" },
  { stage: "Business Case / Proposal", count: 1, share: "3%" },
];

const UK_INDUSTRIES = [
  { industry: "Retail / Wholesale", count: 29, share: "50%" },
  { industry: "Hospitality", count: 14, share: "24%" },
  { industry: "Non-ICP", count: 7, share: "12%" },
  { industry: "Manufacturing", count: 6, share: "10%" },
  { industry: "Transportation", count: 1, share: "2%" },
  { industry: "Irrelevant / Competitor", count: 1, share: "2%" },
];

const QUALIFICATION = [
  { source: "AE / AM", count: 56, share: "98%", note: "Carrying the whole top-of-funnel." },
  { source: "BDC", count: 1, share: "2%", note: "Effectively zero SDR engine in UK." },
];

const INSIGHTS = [
  {
    title: "Top-of-funnel is where UK is broken, not the close.",
    body: "71% of UK lost deals (22 of 31) died at Pipeline Generation — they never reached Discovery. This isn't a closing problem, it's a qualification + nurture problem. Fix this and the cohort that survives to Discovery already wins at decent rates.",
  },
  {
    title: "We're winning small and losing big.",
    body: "Average UK won deal is €23.9K; average lost qualified deal is €134.8K. The 3 wins are mid-market; the losses include enterprise-shaped logos. We're not yet credible at the top of the UK enterprise market — yet that's where Relesys' Nordic strength sits.",
  },
  {
    title: "'Doesn't see value' is the #1 loss reason — that's a positioning problem.",
    body: "23% of UK losses cite this. It means our quantified ROI story isn't landing for UK buyers. Action: build a UK-specific value calculator (turnover £, training £, comms £) and require it in every Discovery → Business Case transition.",
  },
  {
    title: "No SDR engine in UK.",
    body: "56 of 57 UK deals were qualified by an AE/AM. 1 by a BDC. AEs are sourcing their own meetings, which caps coverage and consistency. A UK BDC pod is the single highest-leverage hire.",
  },
  {
    title: "Data hygiene is invisible — Deal Source is blank on 100% of UK deals.",
    body: "Without source, we can't attribute, optimise, or scale what's working. First 30 days: mandate Source, Champion, EB, and £-value at qualification. No exceptions.",
  },
  {
    title: "Retail + hospitality is 74% of UK pipeline — but 12% is Non-ICP noise.",
    body: "Strong ICP signal — retail/wholesale + hospitality dominate. But 7 Non-ICP deals are dragging conversion and AE time. Tighten the qualification rubric — Non-ICP deals shouldn't enter the pipeline.",
  },
  {
    title: "Open pipeline is €748K — most of it dependent on 2 owners.",
    body: "Timber owns 24 of 58 UK deals (41%), Mario owns 14 (24%). Concentration risk. Spreading load + adding capacity is a near-term hire decision.",
  },
];

const PENETRATION_PLAN = [
  {
    horizon: "Days 1–30",
    title: "Diagnose, instrument, focus.",
    actions: [
      "Audit every UK open deal. Disqualify the Non-ICP ones publicly — earn AE trust by killing dead weight.",
      "Lock data hygiene: every UK deal must have Source, Champion, EB, £-value, and a Mutual Close Plan within 14 days of qualification.",
      "Build a UK-specific ROI calculator — turnover £, training £, shrink £ — and require it in every Discovery readout.",
      "Pick 20 'lighthouse' UK targets across retail + hospitality. Greggs is #1.",
    ],
  },
  {
    horizon: "Days 31–90",
    title: "Land a UK lighthouse and rebuild the funnel.",
    actions: [
      "Run aggressive multi-thread on top 20. Bring SE + CRO to 5 of them.",
      "Reactivate the 'Doesn't see value' cohort (7 deals) with the new ROI calculator and a UK reference call.",
      "Co-design the first UK BDC pod with leadership. Target hire dates set.",
      "Two UK trade events booked (BRC Retail Tech, Hospitality Tech UK) — convert into 30 booked meetings.",
    ],
  },
  {
    horizon: "Days 91–180",
    title: "Build the machine.",
    actions: [
      "Onboard 2 UK BDCs. Targets: 15 SQLs each per month.",
      "Stand up 3 UK partner channels — retail SI, hospitality consultancy, employee-benefits broker.",
      "Publish 3 UK case studies (assuming Greggs / 1 hospitality / 1 specialty retail land).",
      "UK quarterly target: £750K new ARR booked by H2 end.",
    ],
  },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function RelesysPrepClient() {
  const [activeTab, setActiveTab] = useState<"agenda" | "part1" | "part2" | "part3">("agenda");

  return (
    <div className="min-h-screen bg-background text-cream">
      <TopBar />
      <Hero />

      <nav className="sticky top-0 z-30 bg-background/85 backdrop-blur border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center gap-1 py-2.5">
          {(
            [
              ["agenda", "Agenda"],
              ["part1", "Part 1 · Sales Process"],
              ["part2", "Part 2 · Greggs"],
              ["part3", "Part 3 · UK GTM"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-3.5 py-1.5 text-sm rounded-md transition-colors ${
                activeTab === key
                  ? "bg-coral text-white"
                  : "text-cream-muted hover:text-cream hover:bg-surface-hover"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        {activeTab === "agenda" && <AgendaSection />}
        {activeTab === "part1" && <Part1 />}
        {activeTab === "part2" && <Part2 />}
        {activeTab === "part3" && <Part3 />}
      </main>

      <Footer />
    </div>
  );
}

// ─── Components ──────────────────────────────────────────────────────────────

function TopBar() {
  return (
    <div className="bg-coral text-white text-xs sm:text-sm py-2 px-4 text-center font-medium">
      Founding AE · Relesys UK · Jack Dewhurst — case prep
    </div>
  );
}

function Hero() {
  return (
    <header className="border-b border-surface-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-[11px] tracking-[0.14em] uppercase text-cream-muted mb-6">
          Case prep · 75 minutes · 3 parts
        </div>
        <h1 className="font-display text-display-lg font-bold leading-tight">
          <span className="text-coral">Champion the frontline.</span>
          <br />
          Scale Relesys in the UK.
        </h1>
        <p className="mt-6 text-body-lg text-cream-muted max-w-2xl">
          Sales process, an ICP-fit UK target (Greggs), and a data-driven plan to
          accelerate UK market penetration — built on top of the HubSpot snapshot
          and what I'd do in the first 180 days.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="#agenda"
            className="inline-flex items-center gap-2 px-5 h-11 rounded-lg bg-coral text-white font-medium hover:bg-coral-hover transition-colors"
          >
            Start the walkthrough
          </Link>
          <span className="text-xs text-cream-muted font-mono">paply.io/prep/relesys</span>
        </div>
      </div>
    </header>
  );
}

function AgendaSection() {
  return (
    <section id="agenda" className="space-y-10">
      <SectionTitle eyebrow="Agenda" title="How I'll structure 75 minutes" />
      <div className="grid grid-cols-1 md:grid-cols-5 gap-px bg-surface-border rounded-xl overflow-hidden border border-surface-border">
        {AGENDA.map((row) => (
          <div key={row.time} className="bg-surface p-5 flex flex-col gap-2">
            <span className="text-[10px] tracking-[0.14em] uppercase text-coral font-mono">
              {row.part}
            </span>
            <span className="text-xs text-cream-muted font-mono">{row.time}</span>
            <span className="text-sm font-medium text-cream leading-snug">{row.title}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Relesys customers" value="20K+" hint="stores across 97 countries" />
        <StatCard label="UK deals in dataset" value="58" hint="3.6% of all deals" />
        <StatCard label="UK win rate" value="8.8%" hint="3 won / 34 closed" trend="down" />
      </div>

      <div className="rounded-xl border border-surface-border bg-surface p-6">
        <h3 className="text-base font-semibold text-cream mb-3">
          What I'm trying to show today
        </h3>
        <ul className="space-y-2 text-sm text-cream-muted leading-relaxed">
          <li>· I run a rigorous, MEDDICC-flavoured sales process that scales from SMB to enterprise.</li>
          <li>· I do my homework — Greggs is a deliberate Relesys ICP pick, not a guess.</li>
          <li>· I read sales data critically and turn it into a 30-60-90 plan.</li>
          <li>· I understand frontline workforce engagement is the wedge, not "comms software."</li>
        </ul>
      </div>
    </section>
  );
}

function Part1() {
  return (
    <section id="part1" className="space-y-10">
      <SectionTitle
        eyebrow="Part 1 · 15 min"
        title="Sales process, A → Z"
        subtitle="How I handle an ICP account in a crowded, competitive market — from first research to expansion."
      />

      <div className="space-y-3">
        {SALES_PROCESS.map((item, i) => (
          <QA key={item.q} index={i + 1} q={item.q} a={item.a} />
        ))}
      </div>

      <SectionTitle
        eyebrow="A typical week"
        title="How I structure time"
        subtitle="Cluster meetings, protect deep work, never lose the forecast."
      />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {WEEK_STRUCTURE.map((day) => (
          <div
            key={day.day}
            className="rounded-xl border border-surface-border bg-surface p-5 flex flex-col gap-2"
          >
            <span className="text-[10px] tracking-[0.14em] uppercase text-coral font-mono">
              {day.day}
            </span>
            <span className="text-sm font-semibold text-cream">{day.focus}</span>
            <span className="text-xs text-cream-muted leading-relaxed">{day.detail}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Part2() {
  return (
    <section id="part2" className="space-y-12">
      <SectionTitle
        eyebrow="Part 2 · 15 min"
        title="Why Greggs is my Relesys UK target"
        subtitle="Pure frontline, 2,500 stores, mobile-literate, growth narrative. A direct twin to Dunkin' — already a Relesys customer."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-coral/30 bg-coral/5 p-6 space-y-3">
          <h3 className="text-base font-semibold text-coral">Why Greggs · the fit</h3>
          <ul className="space-y-2 text-sm text-cream leading-relaxed">
            {ICP_FIT_REASONS.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="text-coral">→</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-surface-border bg-surface p-6 space-y-4">
          <h3 className="text-base font-semibold text-cream">Account snapshot</h3>
          <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
            <dt className="text-cream-muted">HQ</dt>
            <dd className="text-cream">Newcastle, UK</dd>
            <dt className="text-cream-muted">Stores</dt>
            <dd className="text-cream">2,500+ (target 3,500 by 2028)</dd>
            <dt className="text-cream-muted">Frontline staff</dt>
            <dd className="text-cream">~32,500</dd>
            <dt className="text-cream-muted">Revenue</dt>
            <dd className="text-cream">£2.0B+ (2024)</dd>
            <dt className="text-cream-muted">CEO</dt>
            <dd className="text-cream">Roisin Currie (ex-CPO)</dd>
            <dt className="text-cream-muted">Tech maturity</dt>
            <dd className="text-cream">22M+ app downloads</dd>
          </dl>
        </div>
      </div>

      <SectionTitle eyebrow="Top 3 personas" title="Who I'm going after — and why" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {PERSONAS.map((p) => (
          <div key={p.title} className="rounded-xl border border-surface-border bg-surface p-6 space-y-3">
            <span className="text-[10px] tracking-[0.14em] uppercase text-coral font-mono">
              {p.role}
            </span>
            <h3 className="text-base font-semibold text-cream">{p.title}</h3>
            <div className="text-sm text-cream-muted">
              <div className="text-cream font-medium">{p.name}</div>
              <div className="font-mono text-xs">{p.linkedin}</div>
            </div>
            <p className="text-sm text-cream-muted leading-relaxed">{p.why}</p>
            <div className="pt-3 border-t border-surface-border">
              <span className="text-[10px] tracking-[0.14em] uppercase text-cream-muted font-mono">
                Opening hook
              </span>
              <p className="text-sm text-cream mt-1 leading-relaxed">{p.hook}</p>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle eyebrow="Plan of attack" title="From cold to closed in 8–12 weeks" />
      <div className="space-y-3">
        {ATTACK_PLAN.map((step, i) => (
          <div
            key={step.step}
            className="rounded-xl border border-surface-border bg-surface p-5 flex gap-5"
          >
            <div className="flex-shrink-0 w-24">
              <div className="text-coral font-mono text-xs">{step.step}</div>
              <div className="text-cream-muted font-mono text-xs mt-1">Step {i + 1}</div>
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-cream">{step.action}</div>
              <div className="text-sm text-cream-muted leading-relaxed mt-1.5">{step.detail}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-surface-border bg-surface p-6">
          <h3 className="text-base font-semibold text-cream mb-4">Client references I'd use</h3>
          <ul className="space-y-3">
            {REFERENCES.map((ref) => (
              <li key={ref.name}>
                <div className="text-sm font-semibold text-cream">{ref.name}</div>
                <div className="text-sm text-cream-muted leading-relaxed mt-0.5">{ref.reason}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-coral/30 bg-gradient-to-br from-coral/10 to-transparent p-6">
          <h3 className="text-base font-semibold text-cream mb-4">£-value to Relesys</h3>
          <div className="space-y-4">
            <Money label="Year 1 ARR (pilot → enterprise rollout)" value="£600K – £900K" />
            <Money label="Full rollout ARR (3-year)" value="£1.0M – £1.4M" hint="32K users · ~£3-4/user/mo" />
            <Money label="Expansion (L&D module, deskless add-ons)" value="+£200K – £400K" hint="Years 2-3" />
            <Money label="Strategic value: UK lighthouse case study" value="Priceless" hint="Unlocks 20+ similar UK ICPs" coral />
          </div>
          <p className="text-xs text-cream-muted mt-4 leading-relaxed">
            Pricing assumes £25–35/user/year fully-loaded, 12-month ramp, 3-year contract.
            Conservative midpoint £750K Year-1 ARR.
          </p>
        </div>
      </div>
    </section>
  );
}

function Part3() {
  return (
    <section id="part3" className="space-y-12">
      <SectionTitle
        eyebrow="Part 3 · 20 min"
        title="What the HubSpot data tells me about UK"
        subtitle="58 UK deals. 3 won, 31 lost, 24 open. Underweight, under-resourced, and ready to scale — if we fix the right things in the right order."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="UK deals" value="58" hint={`${UK_STATS.ukShare} of all deals`} />
        <StatCard label="Win rate" value={UK_STATS.winRate} hint={`${UK_STATS.won} won / 34 closed`} trend="down" />
        <StatCard label="Avg won deal" value="€23.9K" hint="winning small" />
        <StatCard label="Avg lost (qualified)" value="€134.8K" hint="losing big" trend="down" />
      </div>

      <SectionTitle eyebrow="Insight 1 of 7" title="71% of UK losses die at top of funnel" />
      <div className="rounded-xl border border-surface-border bg-surface p-6 space-y-4">
        <p className="text-sm text-cream-muted leading-relaxed max-w-3xl">
          22 of 31 lost UK deals never made it past Pipeline Generation. That's not a closing
          problem. It's a qualification + nurture problem. The cohort that reaches Discovery and
          beyond already converts at a workable rate.
        </p>
        <div className="space-y-2">
          {STAGE_BEFORE_LOST.map((s) => (
            <BarRow key={s.stage} label={s.stage} count={s.count} share={s.share} highlight={s.red} />
          ))}
        </div>
      </div>

      <SectionTitle eyebrow="Insight 2 of 7" title={`"Doesn't see value" is the #1 loss reason`} />
      <div className="rounded-xl border border-surface-border bg-surface p-6 space-y-4">
        <p className="text-sm text-cream-muted leading-relaxed max-w-3xl">
          23% of UK losses cite this. UK buyers aren't being told a quantified, UK-specific story.
          The fix is a UK ROI calculator (turnover £, training £, comms £) made mandatory in every
          Discovery → Business Case transition.
        </p>
        <div className="space-y-2">
          {LOST_REASONS.map((r) => (
            <BarRow key={r.reason} label={r.reason} count={r.count} share={r.share} note={r.note} />
          ))}
        </div>
      </div>

      <SectionTitle eyebrow="Insight 3 of 7" title="No SDR engine in the UK" />
      <div className="rounded-xl border border-surface-border bg-surface p-6 space-y-4">
        <p className="text-sm text-cream-muted leading-relaxed max-w-3xl">
          56 of 57 UK deals were qualified by an AE or AM. 1 by a BDC. AEs are sourcing
          their own meetings — which caps coverage and burns AE capacity that should go into
          closing. A UK BDC pod is the single highest-leverage hire.
        </p>
        <div className="space-y-2">
          {QUALIFICATION.map((q) => (
            <BarRow key={q.source} label={q.source} count={q.count} share={q.share} note={q.note} highlight={q.source === "BDC"} />
          ))}
        </div>
      </div>

      <SectionTitle eyebrow="Insight 4 of 7" title="Retail + hospitality = 74% — but 12% is Non-ICP noise" />
      <div className="rounded-xl border border-surface-border bg-surface p-6 space-y-2">
        {UK_INDUSTRIES.map((i) => (
          <BarRow
            key={i.industry}
            label={i.industry}
            count={i.count}
            share={i.share}
            highlight={["Non-ICP", "Irrelevant / Competitor"].includes(i.industry)}
          />
        ))}
        <p className="text-sm text-cream-muted leading-relaxed pt-3 max-w-3xl">
          ICP signal is clear. But 8 of 58 UK deals are Non-ICP or irrelevant. They drag conversion,
          burn AE time, and pollute the funnel.
        </p>
      </div>

      <SectionTitle
        eyebrow="The other 3 insights"
        title="At a glance"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {INSIGHTS.slice(4).map((insight) => (
          <div
            key={insight.title}
            className="rounded-xl border border-surface-border bg-surface p-5 space-y-2"
          >
            <h4 className="text-sm font-semibold text-cream">{insight.title}</h4>
            <p className="text-sm text-cream-muted leading-relaxed">{insight.body}</p>
          </div>
        ))}
      </div>

      <SectionTitle
        eyebrow="The plan"
        title="30 → 60 → 90 → 180 days"
        subtitle="What I'd actually do in the first six months as Founding AE."
      />
      <div className="space-y-4">
        {PENETRATION_PLAN.map((horizon) => (
          <div
            key={horizon.horizon}
            className="rounded-xl border border-surface-border bg-surface p-6"
          >
            <div className="flex flex-wrap items-baseline gap-3 mb-4">
              <span className="text-[10px] tracking-[0.14em] uppercase text-coral font-mono">
                {horizon.horizon}
              </span>
              <h3 className="text-base font-semibold text-cream">{horizon.title}</h3>
            </div>
            <ul className="space-y-2">
              {horizon.actions.map((a) => (
                <li key={a} className="flex gap-3 text-sm text-cream-muted leading-relaxed">
                  <span className="text-coral mt-0.5">●</span>
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-coral/30 bg-coral/5 p-6">
        <h3 className="text-base font-semibold text-coral mb-3">My one-line view</h3>
        <p className="text-cream text-body-md leading-relaxed">
          The UK market isn't broken — it's under-resourced and under-instrumented. Add a BDC pod,
          tighten qualification, build a UK-specific ROI story, and land one lighthouse logo.
          Everything else compounds from there.
        </p>
      </div>
    </section>
  );
}

function SectionTitle({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="space-y-3 max-w-3xl">
      <span className="text-[10px] tracking-[0.14em] uppercase text-coral font-mono">
        {eyebrow}
      </span>
      <h2 className="font-display text-display-sm sm:text-display-md font-bold tracking-tight text-cream">
        {title}
      </h2>
      {subtitle && (
        <p className="text-body-md text-cream-muted leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}

function QA({ q, a, index }: { q: string; a: string; index: number }) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface p-5 sm:p-6">
      <div className="flex items-baseline gap-3 mb-2">
        <span className="text-[10px] tracking-[0.14em] uppercase text-coral font-mono">
          Q{index.toString().padStart(2, "0")}
        </span>
        <h3 className="text-sm font-semibold text-cream leading-snug">{q}</h3>
      </div>
      <p className="text-sm text-cream-muted leading-relaxed">{a}</p>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  trend,
}: {
  label: string;
  value: string;
  hint?: string;
  trend?: "up" | "down";
}) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface p-5">
      <div className="text-[10px] tracking-[0.14em] uppercase text-cream-muted font-mono mb-2">
        {label}
      </div>
      <div className="text-2xl sm:text-3xl font-bold text-cream tracking-tight">{value}</div>
      {hint && (
        <div
          className={`text-xs mt-1.5 ${
            trend === "down" ? "text-coral" : trend === "up" ? "text-green" : "text-cream-muted"
          }`}
        >
          {hint}
        </div>
      )}
    </div>
  );
}

function BarRow({
  label,
  count,
  share,
  note,
  highlight,
}: {
  label: string;
  count: number;
  share: string;
  note?: string;
  highlight?: boolean;
}) {
  const pct = parseFloat(share.replace("%", ""));
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-sm">
        <span className={highlight ? "text-coral font-medium" : "text-cream"}>{label}</span>
        <span className="text-cream-muted font-mono text-xs">
          {count} · {share}
        </span>
      </div>
      <div className="h-1.5 rounded bg-surface-hover overflow-hidden">
        <div
          className={`h-full ${highlight ? "bg-coral" : "bg-cream/60"}`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
      {note && <div className="text-xs text-cream-muted/80 italic">{note}</div>}
    </div>
  );
}

function Money({
  label,
  value,
  hint,
  coral,
}: {
  label: string;
  value: string;
  hint?: string;
  coral?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div>
        <div className="text-sm text-cream">{label}</div>
        {hint && <div className="text-xs text-cream-muted">{hint}</div>}
      </div>
      <div className={`text-lg font-bold tracking-tight ${coral ? "text-coral" : "text-cream"}`}>
        {value}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-surface-border py-10 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-muted font-mono">
        <span>© Jack Dewhurst · Founding AE prep for Relesys UK 2026</span>
        <span>paply.io/prep/relesys · noindex</span>
      </div>
    </footer>
  );
}
