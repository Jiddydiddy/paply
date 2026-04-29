"use client";

import { useState } from "react";

/* ─── data ─── */

const COMPETITORS = [
  {
    tier: "Tier 1",
    risk: "Brand Risk",
    name: "Multiverse",
    desc: "Euan Blair's company. ~$1.8bn valuation. Deep NHS & enterprise footprint. Default name in any RFP.",
    win: "Brand recognition, enterprise procurement relationships, breadth of programme catalogue.",
    lose: "Coaching-heavy, breadth over depth. Pass rates and technical depth lag specialist providers. Expensive at scale.",
    wedge: "AI-native curriculum cadence (weekly Turing College LMS updates) · 96.7% vs 60.5% pass rate · external mentor network from Google, Nasdaq, Moody's.",
    displacement: "\"You're not replacing Multiverse — you're carving out the data & AI track where their breadth becomes a weakness. Specialist beats generalist when the curriculum has to update weekly.\"",
    color: "#E8563A",
  },
  {
    tier: "Tier 2",
    risk: "Technical Risk",
    name: "Cambridge Spark · Corndel",
    desc: "Spark: Python/ML depth, Edukate.ai, HDR UK Level 7. Corndel: FS focus, Imperial-backed, data + leadership combo.",
    win: "Spark: academic credibility. Corndel: tenured FS relationships, leadership tracks.",
    lose: "Spark: rigid cohort model, technical-only audience. Corndel: April 2026 Level 7 cuts hit their core programmes; slower curriculum updates.",
    wedge: "Flexibility and self-paced delivery · AI-for-business reach beyond specialists · curriculum cadence Corndel can't match post-Level-7 reform.",
    displacement: "\"Corndel's Level 7 model just lost government funding for new 22+ starters. Cambridge Spark's rigid cohorts can't match the April 2026 short-course units. Boom is built for what comes next.\"",
    color: "#2D3748",
  },
  {
    tier: "Tier 3",
    risk: "Procurement Risk",
    name: "BPP · Kaplan · QA · Firebrand",
    desc: "Broad catalogues. Entrenched on approved-provider lists and supplier frameworks. Generalist heritage.",
    win: "Procurement relationships, framework incumbency, catalogue breadth.",
    lose: "Quality gap — pass rates and modern delivery cadence. The 25% co-investment under reform makes their failure rate much more expensive.",
    wedge: "Specialisation · 96.7% vs 60.5% pass rate (every failed apprentice = 25% co-invest write-off) · modern delivery built for the new units format.",
    displacement: "\"With co-investment going from 5% to 25%, every failed apprentice now costs you five times as much out of pocket. The pass-rate gap (96.7% vs 60.5%) is no longer a footnote — it's a CFO line item.\"",
    color: "#4A5568",
  },
];

const REFORMS = [
  { label: "Window Halved", detail: "24 → 12 month expiry", icon: "⏱" },
  { label: "Top-Up Gone", detail: "10% government top-up removed", icon: "🚫" },
  { label: "Co-Invest 5×", detail: "5% → 25% over levy", icon: "💷" },
  { label: "Level 7 Cut", detail: "Funding withdrawn for 22+ starters", icon: "✂️" },
  { label: "Units Launch", detail: "30–140hr modules in AI / digital / engineering", icon: "🧩" },
];

type ContactStatus = "verified" | "to-verify" | "structural" | "no-outreach";

interface Contact {
  account: string;
  name: string;
  role: string;
  status: ContactStatus;
  persona: string;
  why: string;
  hook: string;
  channel: string;
}

const CONTACTS: Contact[] = [
  { account: "Lloyds Banking Group", name: "Sameer Gupta", role: "Chief Data & AI Officer (incoming June 2026)", status: "verified", persona: "Champion", why: "Joining from DBS Bank. New role = vendor reset window before incumbents lock him in. Will need internal allies fast.", hook: "\"Welcome to Lloyds — when you start in June you'll inherit a public commitment to AI fluency for 12k+ colleagues. We ran the equivalent at Moody's: 96.7% pass rate. Worth a 20-min call before you're inside?\"", channel: "LinkedIn first" },
  { account: "Lloyds Banking Group", name: "Ron van Kemenade", role: "Group Chief Operating Officer", status: "verified", persona: "Influencer", why: "Ex-CTO/CIO at ING. Sameer's boss. Technical leader with CEO's ear. Owns the operating-model lens on any vendor decision.", hook: "Don't lead with him — reference his ING transformation experience to build credibility if Sameer engages.", channel: "Via Sameer" },
  { account: "Lloyds Banking Group", name: "Sharon Doherty", role: "Chief People & Places Officer", status: "verified", persona: "Economic Buyer", why: "Recent LinkedIn post (Mar 2026) on 'futureproofing skills' — outreach hook gift-wrapped. Owns the L&D budget that the levy flows through.", hook: "\"Saw your post on futureproofing skills — the Levy reform halves your spend window from 24 to 12 months. We're the data/AI specialist Moody's chose. Worth comparing notes?\"", channel: "Email + LinkedIn" },
  { account: "Octopus Energy", name: "Stuart Jackson", role: "CFO & Co-Founder (owns data science)", status: "verified", persona: "Economic Buyer", why: "CFO with explicit responsibility for finance, procurement, market risk AND data science. Unusual and a strong buying signal.", hook: "\"You own both the budget and the data science function — rare combo. We're the data/AI specialist Moody's and Thermo Fisher chose, levy-funded. 20 mins?\"", channel: "Email + LinkedIn" },
  { account: "Octopus Energy", name: "Margaret Cooney", role: "Chief Operating Officer", status: "verified", persona: "Decision Maker", why: "Without a traditional HR function, workforce capability rolls up to her. Operating-side decision maker.", hook: "\"Octopus's edge is Kraken — but the moat shrinks when only the engineers can use it. Levy spend can fund the rest of the workforce.\"", channel: "LinkedIn first" },
  { account: "Octopus Energy", name: "James Eddison", role: "CTO & Co-Founder", status: "verified", persona: "Influencer", why: "Original architect of Kraken. If the CTO doesn't trust the curriculum, the deal dies regardless. He's the technical veto.", hook: "\"Most data apprentices ship a SQL query and not much else. Mentors from Google, Nasdaq, Moody's; weekly curriculum updates. Worth showing you graduate portfolios?\"", channel: "Email" },
  { account: "AstraZeneca", name: "[Verify on LinkedIn]", role: "VP / SVP Enterprise Learning", status: "to-verify", persona: "Decision Maker", why: "The actual L&D decision-maker sits below the CHRO (who is their General Counsel, Jeff Pott). Search LinkedIn.", hook: "Lead with the Thermo Fisher case study. Angle: lab and ops staff needing AI tooling fluency.", channel: "LinkedIn first" },
  { account: "Tesco", name: "Imran Nawaz", role: "Chief Financial Officer", status: "verified", persona: "Economic Buyer", why: "Was CFO at Tate & Lyle while Boom was already engaged there. Existing logo = warm intro path.", hook: "\"You worked with Boom's predecessor at Tate & Lyle. Different scale at Tesco but the same problem at 10x: largest single levy pot in UK retail.\"", channel: "Warm intro via Tate & Lyle" },
  { account: "Tesco", name: "[Verify on LinkedIn]", role: "Group L&D Director / Director of Colleague Learning", status: "to-verify", persona: "Decision Maker", why: "Roles centred at Welwyn Garden City HQ. Search 'Tesco Colleague Learning' on LinkedIn.", hook: "\"Biggest single levy pot in UK retail, publicly criticised utilisation, board-level productivity question now that 12-month expiry kicks in.\"", channel: "LinkedIn first" },
  { account: "BT Group", name: "Alison Wilcox", role: "Chief People & Culture Officer", status: "verified", persona: "Economic Buyer", why: "Executive Committee member. 40k-role restructure makes redeployment-vs-redundancy a board narrative. Owns levy-spend directly.", hook: "\"Every colleague redeployed instead of made redundant changes the unit economics of your restructure. Boom's pass rate makes the maths work.\"", channel: "Email + LinkedIn" },
  { account: "BT Group", name: "Peter Leukert", role: "Chief Digital Officer (since 2025)", status: "verified", persona: "Influencer", why: "Ex-Deutsche Telekom Group CIO. New leader = curriculum modernisation conversation is open.", hook: "\"You ran one of Europe's largest digital transformations at DT. BT's legacy spend is dominated by QA/BPP — worth seeing what an AI-native curriculum looks like?\"", channel: "Email + LinkedIn" },
  { account: "Guy's & St Thomas' NHS", name: "[Verify on LinkedIn]", role: "Director of Workforce Development", status: "to-verify", persona: "Decision Maker", why: "NHS procurement is framework-driven, slow (6-9 months). First trust win = sector case study for all NHS.", hook: "\"NHS levy underspend isn't a procurement problem — it's a curriculum-fit problem. Boom's data/AI specialism gives a defensible answer for the 10-Year Plan workforce mandate.\"", channel: "Email · Slow cycle" },
  { account: "Auto Trader", name: "[Verify on LinkedIn]", role: "Chief People Officer", status: "to-verify", persona: "Economic Buyer", why: "~1,100 employees, FTSE-listed. Pure data business — CPO + CTO joint sponsorship = 6-10 week cycle.", hook: "\"Your product IS AI. Your commercial and ops teams selling it aren't AI-fluent yet. Boom closes that gap on levy you're already paying.\"", channel: "Email + LinkedIn" },
  { account: "Trainline", name: "[Verify on LinkedIn]", role: "Chief People Officer", status: "to-verify", persona: "Economic Buyer", why: "~1,200 employees. Recent CEO change = budget mobility.", hook: "\"With a new CEO mandate, levy spend is one of the easier line items to redirect — personalisation literacy outside engineering is the fastest path to revenue impact.\"", channel: "Email + LinkedIn" },
  { account: "Wise", name: "[Verify on LinkedIn]", role: "Chief People Officer / Head of People Ops", status: "to-verify", persona: "Economic Buyer", why: "~6k+ employees, FCA regulated, founder-influenced. AML/transaction monitoring on ML is the wedge.", hook: "\"AML and transaction monitoring increasingly run on ML. Your compliance team needs to interrogate model outputs, not just trust them. Levy pays for that.\"", channel: "Email + LinkedIn" },
  { account: "Sage Group", name: "[Verify on LinkedIn]", role: "Chief People Officer", status: "to-verify", persona: "Economic Buyer", why: "~13k global, UK-HQ Newcastle. Public Copilot strategy. Newcastle HQ is off-radar for London-centric providers.", hook: "\"Sage Copilot's success depends on the 80% of your workforce who don't build it. London-centric providers won't deliver in Newcastle — that's our wedge.\"", channel: "Email + LinkedIn" },
];

const ACCOUNTS_SUMMARY = [
  { section: "A", account: "Lloyds Banking Group", pattern: "Pattern match: Moody's", cycle: "4–6 mo", hook: "Sameer Gupta starts as CDAIO in June 2026 — vendor reset window.", verified: "Sameer Gupta · Sharon Doherty · Ron van Kemenade", color: "#E8563A" },
  { section: "A", account: "AstraZeneca", pattern: "Pattern match: Thermo Fisher", cycle: "3–5 mo", hook: "CHRO is the General Counsel — actual L&D buyer sits below.", verified: "Pascal Soriot · Jeff Pott · Pam Cheng · Mene Pangalos", color: "#8B5CF6" },
  { section: "A", account: "Tesco", pattern: "Levy whale", cycle: "6+ mo", hook: "WARM PATH: Imran Nawaz (CFO) was at Tate & Lyle — existing Boom logo.", verified: "Ken Murphy · Imran Nawaz · Ashwin Prasad", color: "#0066CC" },
  { section: "A", account: "BT Group", pattern: "Levy whale + restructure", cycle: "4–6 mo", hook: "Alison Wilcox (CHRO) + Peter Leukert (CDO) is the strongest two-person play.", verified: "Allison Kirkby · Alison Wilcox · Peter Leukert · Tom Meakin", color: "#6366F1" },
  { section: "A", account: "Guy's & St Thomas' NHS", pattern: "New sector wedge", cycle: "6–9 mo", hook: "Slowest cycle. First win = sector case study.", verified: "All to verify on LinkedIn", color: "#059669" },
  { section: "B", account: "Octopus Energy", pattern: "Founder-led · AI is the moat", cycle: "4–8 wk", hook: "NO HR FUNCTION. Pitch CFO + COO + CTO instead of CPO.", verified: "Stuart Jackson · Margaret Cooney · James Eddison", color: "#EC4899" },
  { section: "B", account: "Auto Trader", pattern: "AI is the product", cycle: "6–10 wk", hook: "FTSE100 but small enough for CPO + CTO joint sponsorship.", verified: "All to verify", color: "#F59E0B" },
  { section: "B", account: "Trainline", pattern: "New CEO · personalisation", cycle: "6–10 wk", hook: "Recent CEO change = budget mobility.", verified: "All to verify", color: "#14B8A6" },
  { section: "B", account: "Wise", pattern: "Regulated fintech", cycle: "8–12 wk", hook: "AML/transaction-monitoring on ML. Sell to Risk + People joint.", verified: "All to verify", color: "#8B5CF6" },
  { section: "B", account: "Sage Group", pattern: "Off-radar HQ · Copilot", cycle: "8–12 wk", hook: "Newcastle HQ is off-radar for London-centric providers.", verified: "All to verify", color: "#6366F1" },
];

const SEQUENCE_STEPS = [
  { day: "Day 0", action: "Champion email", detail: "Lead with pain + case study" },
  { day: "Day 2", action: "LinkedIn connect", detail: "No pitch — just connect" },
  { day: "Day 5", action: "Influencer email", detail: "Technical angle" },
  { day: "Day 9", action: "Champion follow-up", detail: "+ case study attachment" },
  { day: "Day 14", action: "Economic Buyer", detail: "Only if Champion silent" },
  { day: "Day 21", action: "Pause", detail: "2 weeks. Re-engage on new trigger only" },
];

const QUESTIONS = [
  "Average deal size and sales cycle today?",
  "Real ICP — enterprise mega-accounts or mid-market (500–5,000 employees)?",
  "Current pipeline mix and where new reps are expected to source from?",
  "Quota structure and ramp expectations?",
];

/* ─── tabs ─── */

type Tab = "landscape" | "accounts" | "contacts" | "sequence" | "questions";

const TABS: { key: Tab; label: string }[] = [
  { key: "landscape", label: "Competitive Landscape" },
  { key: "accounts", label: "Target Accounts" },
  { key: "contacts", label: "Decision-Maker Map" },
  { key: "sequence", label: "Sequencing" },
  { key: "questions", label: "Open Questions" },
];

/* ─── component ─── */

export default function BoomPrepClient() {
  const [tab, setTab] = useState<Tab>("landscape");
  const [expandedCompetitor, setExpandedCompetitor] = useState<number | null>(null);
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [contactFilter, setContactFilter] = useState<string>("all");

  const uniqueAccounts = Array.from(new Set(CONTACTS.map((c) => c.account)));

  return (
    <div className="min-h-screen bg-[#0F1419] text-[#E8E6E3]">
      {/* Header */}
      <header className="border-b border-[#2D333B] bg-[#161B22]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-8 bg-[#E8563A] rounded-full" />
                <h1 className="text-2xl font-bold tracking-tight">Boom Training</h1>
              </div>
              <p className="text-[#8B949E] text-sm ml-5">
                Round 2 Prep · Competitor Displacement & Route to DM · Jack Dewhurst · Confidential
              </p>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-[#8B949E]">Pass rate advantage</div>
                <div className="text-2xl font-bold text-[#E8563A]">96.7%</div>
                <div className="text-xs text-[#8B949E]">vs 60.5% national avg</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab navigation */}
      <nav className="border-b border-[#2D333B] bg-[#161B22] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  tab === t.key
                    ? "border-[#E8563A] text-[#E8563A]"
                    : "border-transparent text-[#8B949E] hover:text-[#E8E6E3] hover:border-[#484F58]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {tab === "landscape" && (
          <div className="space-y-8">
            {/* Section header */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">01 · Competitive Landscape</h2>
              <p className="text-2xl font-bold">Three risk vectors. Three different plays.</p>
            </div>

            {/* Competitor cards */}
            <div className="grid gap-6 lg:grid-cols-3">
              {COMPETITORS.map((c, i) => (
                <div
                  key={i}
                  className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden hover:border-[#484F58] transition-colors cursor-pointer"
                  onClick={() => setExpandedCompetitor(expandedCompetitor === i ? null : i)}
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">{c.tier} · {c.risk}</span>
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{c.name}</h3>
                    <p className="text-sm text-[#8B949E] mb-4">{c.desc}</p>

                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-green-400 mb-1">Where they win</div>
                        <p className="text-sm text-[#C9D1D9]">{c.win}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-1">Where they lose</div>
                        <p className="text-sm text-[#C9D1D9]">{c.lose}</p>
                      </div>
                    </div>
                  </div>

                  {/* Wedge — always visible */}
                  <div className="border-t border-[#2D333B] px-6 py-4 bg-[#0D1117]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Boom&apos;s wedge</div>
                    <p className="text-sm text-[#C9D1D9]">{c.wedge}</p>
                  </div>

                  {/* Displacement script — expandable */}
                  {expandedCompetitor === i && (
                    <div className="border-t border-[#E8563A]/30 px-6 py-4 bg-[#E8563A]/5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-2">Displacement script</div>
                      <p className="text-sm italic text-[#E8E6E3]">{c.displacement}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* April 2026 Reforms */}
            <div className="mt-12">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">03 · April 2026 Reforms</h2>
              <p className="text-xl font-bold mb-6">Why this matters now</p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {REFORMS.map((r, i) => (
                  <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-xl p-4 text-center hover:border-[#E8563A]/40 transition-colors">
                    <div className="text-2xl mb-2">{r.icon}</div>
                    <div className="text-sm font-bold text-[#E8563A] mb-1">{r.label}</div>
                    <div className="text-xs text-[#8B949E]">{r.detail}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#484F58] mt-4 italic">
                These five changes create the most significant selling window in apprenticeship history. Every conversation should reference at least one.
              </p>
            </div>
          </div>
        )}

        {tab === "accounts" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Target Accounts</h2>
              <p className="text-2xl font-bold">10 accounts. Two sections.</p>
              <p className="text-sm text-[#8B949E] mt-1">Section A = enterprise targets (long cycle). Section B = wildcards (faster decisions).</p>
            </div>

            {["A", "B"].map((section) => (
              <div key={section}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${section === "A" ? "bg-[#E8563A]/20 text-[#E8563A]" : "bg-green-500/20 text-green-400"}`}>
                    Section {section}
                  </span>
                  {section === "A" ? "Enterprise Targets" : "Wildcards — Faster Decisions"}
                </h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {ACCOUNTS_SUMMARY.filter((a) => a.section === section).map((a, i) => (
                    <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5 hover:border-[#484F58] transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                        <h4 className="font-bold">{a.account}</h4>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{a.pattern}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{a.cycle}</span>
                      </div>
                      <p className="text-sm text-[#C9D1D9] mb-3">{a.hook}</p>
                      <div className="text-xs text-[#484F58]">
                        <span className="text-[#8B949E] font-medium">Verified: </span>{a.verified}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "contacts" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">04 · Decision-Maker Map</h2>
                <p className="text-2xl font-bold">Verified contacts with outreach hooks</p>
              </div>
              <select
                value={contactFilter}
                onChange={(e) => setContactFilter(e.target.value)}
                className="bg-[#161B22] border border-[#2D333B] rounded-lg px-3 py-2 text-sm text-[#C9D1D9] focus:outline-none focus:border-[#E8563A]"
              >
                <option value="all">All accounts</option>
                {uniqueAccounts.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {CONTACTS.filter((c) => contactFilter === "all" || c.account === contactFilter).map((c, i) => (
                <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden hover:border-[#484F58] transition-colors">
                  <div className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                      <div>
                        <div className="text-xs text-[#8B949E] mb-1">{c.account}</div>
                        <h3 className="text-lg font-bold">{c.name}</h3>
                        <p className="text-sm text-[#8B949E]">{c.role}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                          c.status === "verified"
                            ? "bg-green-500/20 text-green-400"
                            : c.status === "to-verify"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-[#2D333B] text-[#8B949E]"
                        }`}>
                          {c.status === "verified" ? "Verified" : c.status === "to-verify" ? "To verify" : c.status}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#C9D1D9]">{c.persona}</span>
                      </div>
                    </div>

                    <p className="text-sm text-[#C9D1D9] mb-3">{c.why}</p>

                    <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#E8563A]">Outreach hook</span>
                        <span className="text-xs text-[#484F58]">{c.channel}</span>
                      </div>
                      <p className="text-sm text-[#E8E6E3] italic">{c.hook}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "sequence" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">05 · Sequencing Rule</h2>
              <p className="text-2xl font-bold">Every account, no exceptions</p>
            </div>

            {/* Visual timeline */}
            <div className="relative">
              <div className="hidden md:block absolute top-8 left-0 right-0 h-0.5 bg-[#2D333B]" />
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                {SEQUENCE_STEPS.map((s, i) => (
                  <div key={i} className="relative">
                    <div className="bg-[#161B22] border border-[#2D333B] rounded-xl p-4 hover:border-[#E8563A]/40 transition-colors">
                      <div className="hidden md:flex w-4 h-4 rounded-full bg-[#E8563A] absolute -top-2 left-1/2 -translate-x-1/2 items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-[#0F1419]" />
                      </div>
                      <div className="text-xs font-bold text-[#E8563A] mb-1">{s.day}</div>
                      <div className="text-sm font-bold mb-1">{s.action}</div>
                      <div className="text-xs text-[#8B949E]">{s.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning */}
            <div className="bg-[#E8563A]/5 border border-[#E8563A]/20 rounded-xl p-5">
              <p className="text-sm text-[#E8563A] font-semibold mb-1">Cardinal rule</p>
              <p className="text-sm text-[#C9D1D9]">
                Never multi-thread the same account on the same day. They talk. Carpet-bombing kills credibility — especially in regulated firms (Lloyds, NHS).
              </p>
            </div>

            {/* Account-specific openers */}
            <div>
              <h3 className="text-lg font-bold mb-4">Per-account displacement angle & opener</h3>
              <select
                value={accountFilter}
                onChange={(e) => setAccountFilter(e.target.value)}
                className="bg-[#161B22] border border-[#2D333B] rounded-lg px-3 py-2 text-sm text-[#C9D1D9] mb-4 focus:outline-none focus:border-[#E8563A]"
              >
                <option value="all">All accounts</option>
                <option value="AstraZeneca">AstraZeneca</option>
                <option value="Tesco">Tesco</option>
                <option value="BT Group">BT Group</option>
                <option value="NHS">Guy&apos;s &amp; St Thomas&apos; NHS</option>
                <option value="Auto Trader">Auto Trader</option>
                <option value="Trainline">Trainline</option>
                <option value="Wise">Wise</option>
                <option value="Sage">Sage Group</option>
              </select>

              <div className="space-y-3">
                {[
                  { account: "AstraZeneca", role: "VP / SVP Enterprise Learning", angle: "vs Multiverse / Corndel", opener: "\"Pattern-match to Thermo Fisher: lab and ops staff need AI-tooling fluency, not just data scientists. UK levy historically allocated to grads — there's a mid-career cohort hiding in plain sight.\"", channel: "LinkedIn first" },
                  { account: "Tesco", role: "Group L&D Director", angle: "vs BPP / Kaplan framework", opener: "\"Biggest single levy pot in UK retail. Clubcard generates the data; the question is whether your store and ops teams have the literacy to act on it. The 12-month clock makes that urgent.\"", channel: "LinkedIn first" },
                  { account: "BT Group", role: "Head of Digital Skills Academy", angle: "vs QA Ltd / BPP", opener: "\"BT's framework spend has known quality issues — your own internal data on completion rates will show the gap vs benchmark. Boom's 96.7% pass rate at Moody's is the directly comparable proof point.\"", channel: "LinkedIn first" },
                  { account: "NHS", role: "Director of Workforce Development", angle: "vs Multiverse NHS footprint", opener: "\"NHS levy underspend isn't a procurement problem — it's a curriculum-fit problem. Boom's data/AI specialism gives you a defensible answer for the 10-Year Plan workforce mandate without displacing your generalist provider.\"", channel: "Email · Slow cycle" },
                  { account: "Auto Trader", role: "CPO · CTO · Head of Data Platform", angle: "vs Cambridge Spark", opener: "\"Your product IS AI. Your commercial and ops teams selling it aren't AI-fluent yet. Boom closes that gap on levy you're already paying — Spark only helps your engineers, we help the rest.\"", channel: "Email + LinkedIn" },
                  { account: "Trainline", role: "CPO · Chief Product Officer", angle: "Greenfield", opener: "\"Recent CEO change = budget mobility. Personalisation drives revenue but is treated as a black box outside engineering. Closing that literacy gap is the fastest path to revenue impact, levy-funded.\"", channel: "Email + LinkedIn" },
                  { account: "Wise", role: "CPO · Head of Compliance Tech", angle: "Greenfield · regulated", opener: "\"AML and transaction monitoring increasingly run on ML. Your second-line compliance team needs to interrogate model outputs, not just trust them. Levy already funds that path — it isn't paying for it today.\"", channel: "Email + LinkedIn" },
                  { account: "Sage", role: "CPO · Chief AI Officer · VP AI Product", angle: "vs Multiverse incumbent footprint", opener: "\"Sage Copilot's success depends on the 80% of your workforce who don't build it. Your levy already funds the path. London-centric providers won't deliver in Newcastle — that's our wedge.\"", channel: "Email + LinkedIn" },
                ]
                  .filter((r) => accountFilter === "all" || r.account === accountFilter)
                  .map((r, i) => (
                    <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                        <span className="font-bold">{r.account}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{r.angle}</span>
                        <span className="text-xs text-[#484F58]">{r.channel}</span>
                      </div>
                      <div className="text-xs text-[#8B949E] mb-2">Role to verify: {r.role}</div>
                      <p className="text-sm italic text-[#C9D1D9]">{r.opener}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {tab === "questions" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Open Questions</h2>
              <p className="text-2xl font-bold">For the co-founder</p>
            </div>

            <div className="space-y-4">
              {QUESTIONS.map((q, i) => (
                <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5 hover:border-[#E8563A]/40 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#E8563A]/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-[#E8563A]">{i + 1}</span>
                    </div>
                    <p className="text-[#E8E6E3] pt-1">{q}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Methodology & caveats */}
            <div className="mt-8">
              <h3 className="text-lg font-bold mb-4">Methodology & Caveats</h3>
              <div className="bg-[#161B22] border border-[#2D333B] rounded-xl divide-y divide-[#2D333B]">
                {[
                  { label: "Sources", detail: "Public sources only: company press releases, executive pages, GlobalData, Bloomberg, LinkedIn, news outlets. No paid databases." },
                  { label: "\"Verified\" means", detail: "Named individual confirmed in current role from at least one public source. Roles can change quickly — re-check before outreach." },
                  { label: "\"To verify\" means", detail: "Role exists but can't reliably name the current holder from public data. LinkedIn search needed before outreach." },
                  { label: "Honest limitations", detail: "Below the C-suite, public data is patchy. The actual L&D Director at most large companies isn't on press releases." },
                  { label: "Pre-meeting check", detail: "Spot-check 3-5 verified names on LinkedIn before Thursday — confirm they're still in role." },
                  { label: "MEDDICC caveat", detail: "These mappings are pre-discovery hypotheses. Real EB and Champion are confirmed in discovery, not before." },
                ].map((item, i) => (
                  <div key={i} className="p-4 flex flex-col sm:flex-row gap-2">
                    <span className="text-sm font-semibold text-[#E8563A] sm:w-40 flex-shrink-0">{item.label}</span>
                    <span className="text-sm text-[#C9D1D9]">{item.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#2D333B] py-6 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-[#484F58]">
          <span>Boom Training · Round 2 Prep · Jack Dewhurst</span>
          <span>Confidential</span>
        </div>
      </footer>
    </div>
  );
}
