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
    wedge: "AI-native curriculum cadence (weekly Turing College LMS updates) · materially higher pass rates than the UK national average · external mentor network from Google, Nasdaq, Moody's.",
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
    wedge: "Specialisation · the pass-rate gap between specialist and generalist providers (every failed apprentice = 25% co-invest write-off) · modern delivery built for the new units format.",
    displacement: "\"With co-investment going from 5% to 25%, every failed apprentice now costs you five times as much out of pocket. The pass-rate gap between specialist and generalist providers is no longer a footnote — it's a CFO line item.\"",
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
  { account: "Lloyds Banking Group", name: "Sameer Gupta", role: "Chief Data & AI Officer (incoming June 2026)", status: "verified", persona: "Champion", why: "Joining from DBS Bank. New role = vendor reset window before incumbents lock him in. Will need internal allies fast.", hook: "\"Welcome to Lloyds — when you start in June you'll inherit a public commitment to AI fluency for 12k+ colleagues. We ran the equivalent at Moody's with pass rates materially above the national average. Worth a 20-min call before you're inside?\"", channel: "LinkedIn first" },
  { account: "Lloyds Banking Group", name: "Ron van Kemenade", role: "Group Chief Operating Officer", status: "verified", persona: "Influencer", why: "Ex-CTO/CIO at ING. Sameer's boss. Technical leader with CEO's ear. Owns the operating-model lens on any vendor decision.", hook: "Don't lead with him — reference his ING transformation experience to build credibility if Sameer engages.", channel: "Via Sameer" },
  { account: "Lloyds Banking Group", name: "Sharon Doherty", role: "Chief People & Places Officer", status: "verified", persona: "Economic Buyer", why: "Recent LinkedIn post (Mar 2026) on 'futureproofing skills' — outreach hook gift-wrapped. Owns the L&D budget that the levy flows through.", hook: "\"Saw your post on futureproofing skills — the Levy reform halves your spend window from 24 to 12 months. We're the data/AI specialist Moody's chose. Worth comparing notes?\"", channel: "Email + LinkedIn" },
  { account: "Lloyds Banking Group", name: "[Verify on LinkedIn]", role: "Director, Group L&D / Head of Data Academy", status: "to-verify", persona: "Decision Maker", why: "Sharon's direct reports own the actual decision. Search 'Lloyds Banking Group' + 'Director Group Learning' or 'Head of Lloyds Data Academy'.", hook: "Lead with the Moody's case study + the 12-month Levy clock.", channel: "LinkedIn first" },
  { account: "Lloyds Banking Group", name: "William Chalmers", role: "Group Chief Financial Officer", status: "verified", persona: "EB Ceiling", why: "Only relevant if levy reform makes co-investment a CFO conversation (over the £15M+ threshold).", hook: "Don't outreach. Reference in CHRO conversations: 'with 25% co-investment now in play, this is also moving onto your CFO's radar.'", channel: "Don't outreach" },
  { account: "Lloyds Banking Group", name: "Charlie Nunn", role: "Group Chief Executive Officer", status: "verified", persona: "Top Cover", why: "Public AI fluency commitment for 12k+ sits on his shoulders. CEO since Aug 2021, ex-HSBC.", hook: "Reference only. 'The Group's commitment to AI fluency for colleagues' is the strategic anchor for any outreach.", channel: "Don't outreach" },
  { account: "Octopus Energy", name: "Stuart Jackson", role: "CFO & Co-Founder (owns data science)", status: "verified", persona: "Economic Buyer", why: "CFO with explicit responsibility for finance, procurement, market risk AND data science. Unusual and a strong buying signal.", hook: "\"You own both the budget and the data science function — rare combo. We're the data/AI specialist Moody's and Thermo Fisher chose, levy-funded. 20 mins?\"", channel: "Email + LinkedIn" },
  { account: "Octopus Energy", name: "Margaret Cooney", role: "Chief Operating Officer", status: "verified", persona: "Decision Maker", why: "Without a traditional HR function, workforce capability rolls up to her. Operating-side decision maker.", hook: "\"Octopus's edge is Kraken — but the moat shrinks when only the engineers can use it. Levy spend can fund the rest of the workforce.\"", channel: "LinkedIn first" },
  { account: "Octopus Energy", name: "James Eddison", role: "CTO & Co-Founder", status: "verified", persona: "Influencer", why: "Original architect of Kraken. If the CTO doesn't trust the curriculum, the deal dies regardless. He's the technical veto.", hook: "\"Most data apprentices ship a SQL query and not much else. Mentors from Google, Nasdaq, Moody's; weekly curriculum updates. Worth showing you graduate portfolios?\"", channel: "Email" },
  { account: "Octopus Energy", name: "Wren White", role: "Chief of Staff", status: "verified", persona: "Coach", why: "In founder-led orgs without HR, the Chief of Staff often informally owns talent decisions and knows what Greg cares about.", hook: "Short LinkedIn note: 'I imagine you see a lot of these — what's the right way to introduce a data/AI apprenticeship provider at Octopus?'", channel: "LinkedIn" },
  { account: "Octopus Energy", name: "Greg Jackson", role: "Founder & CEO", status: "verified", persona: "Top Cover", why: "Famously hands-on, founder-influenced culture. CBE. Active on LinkedIn. Publicly stated Octopus has no HR department.", hook: "Don't outreach directly. Reference his 'no HR' position and Kraken's role as the moat.", channel: "Don't outreach" },
  { account: "AstraZeneca", name: "[Verify on LinkedIn]", role: "VP / SVP Enterprise Learning", status: "to-verify", persona: "Decision Maker", why: "The actual L&D decision-maker sits below the CHRO (who is their General Counsel, Jeff Pott). Search LinkedIn.", hook: "Lead with the Thermo Fisher case study. Angle: lab and ops staff needing AI tooling fluency.", channel: "LinkedIn first" },
  { account: "AstraZeneca", name: "Jeff Pott", role: "General Counsel + CHRO + Chief Compliance Officer", status: "verified", persona: "EB Ceiling", why: "Triple-hat role. Lawyer by background. CHRO since 2021. Owns the budget but delegates decisions.", hook: "Don't outreach. Reference only when establishing scale.", channel: "Don't outreach" },
  { account: "AstraZeneca", name: "Mene Pangalos", role: "EVP, Innovative Medicines & Early Development", status: "verified", persona: "Influencer", why: "Senior R&D leader who feels the AI fluency gap on the ground. Possible champion if R&D voice enters the deal.", hook: "Don't lead with him — his name is the credibility marker if champion brings R&D voice.", channel: "Via champion" },
  { account: "Tesco", name: "Imran Nawaz", role: "Chief Financial Officer", status: "verified", persona: "Economic Buyer", why: "Was CFO at Tate & Lyle while Boom was already engaged there. Existing logo = warm intro path.", hook: "\"You worked with Boom's predecessor at Tate & Lyle. Different scale at Tesco but the same problem at 10x: largest single levy pot in UK retail.\"", channel: "Warm intro via Tate & Lyle" },
  { account: "Tesco", name: "[Verify on LinkedIn]", role: "Group L&D Director / Director of Colleague Learning", status: "to-verify", persona: "Decision Maker", why: "Roles centred at Welwyn Garden City HQ. Search 'Tesco Colleague Learning' on LinkedIn.", hook: "\"Biggest single levy pot in UK retail, publicly criticised utilisation, board-level productivity question now that 12-month expiry kicks in.\"", channel: "LinkedIn first" },
  { account: "Tesco", name: "Ashwin Prasad", role: "UK CEO (since 2025)", status: "verified", persona: "Influencer", why: "New UK CEO. Recent appointee = budget mobility window. Don't lead with him directly.", hook: "Reference: 'with you taking the UK CEO seat last year, the levy underspend in your retail estate is now your KPI.'", channel: "Via L&D" },
  { account: "BT Group", name: "Alison Wilcox", role: "Chief People & Culture Officer", status: "verified", persona: "Economic Buyer", why: "Executive Committee member. 40k-role restructure makes redeployment-vs-redundancy a board narrative. Owns levy-spend directly.", hook: "\"Every colleague redeployed instead of made redundant changes the unit economics of your restructure. Boom's pass rate makes the maths work.\"", channel: "Email + LinkedIn" },
  { account: "BT Group", name: "Peter Leukert", role: "Chief Digital Officer (since 2025)", status: "verified", persona: "Influencer", why: "Ex-Deutsche Telekom Group CIO. New leader = curriculum modernisation conversation is open.", hook: "\"You ran one of Europe's largest digital transformations at DT. BT's legacy spend is dominated by QA/BPP — worth seeing what an AI-native curriculum looks like?\"", channel: "Email + LinkedIn" },
  { account: "BT Group", name: "Tom Meakin", role: "Chief Strategy & Change Officer", status: "verified", persona: "Influencer", why: "Ex-McKinsey senior partner. Joined Nov 2024. Owns large transformation projects. McKinsey-trained eye for unit economics.", hook: "Don't lead with him — if BT pushes back on price/scale, his unit economics lens is the redeployment-cost conversation.", channel: "Via Alison Wilcox" },
  { account: "BT Group", name: "[Verify on LinkedIn]", role: "Head of Digital Skills Academy", status: "to-verify", persona: "Decision Maker", why: "BT publicly markets a Digital Skills Academy. Search 'BT Group Digital Skills Academy' on LinkedIn.", hook: "Lead with framework displacement: 'most BT levy currently goes to QA/BPP — pass-rate gap is significant.'", channel: "LinkedIn first" },
  { account: "Guy's & St Thomas' NHS", name: "[Verify on LinkedIn]", role: "Director of Workforce Development", status: "to-verify", persona: "Decision Maker", why: "NHS procurement is framework-driven, slow (6-9 months). First trust win = sector case study for all NHS.", hook: "\"NHS levy underspend isn't a procurement problem — it's a curriculum-fit problem. Boom's data/AI specialism gives a defensible answer for the 10-Year Plan workforce mandate.\"", channel: "Email · Slow cycle" },
  { account: "Auto Trader", name: "[Verify on LinkedIn]", role: "Chief People Officer", status: "to-verify", persona: "Economic Buyer", why: "~1,100 employees, FTSE-listed. Pure data business — CPO + CTO joint sponsorship = 6-10 week cycle.", hook: "\"Your product IS AI. Your commercial and ops teams selling it aren't AI-fluent yet. Boom closes that gap on levy you're already paying.\"", channel: "Email + LinkedIn" },
  { account: "Trainline", name: "[Verify on LinkedIn]", role: "Chief People Officer", status: "to-verify", persona: "Economic Buyer", why: "~1,200 employees. Recent CEO change = budget mobility.", hook: "\"With a new CEO mandate, levy spend is one of the easier line items to redirect — personalisation literacy outside engineering is the fastest path to revenue impact.\"", channel: "Email + LinkedIn" },
  { account: "Wise", name: "[Verify on LinkedIn]", role: "Chief People Officer / Head of People Ops", status: "to-verify", persona: "Economic Buyer", why: "~6k+ employees, FCA regulated, founder-influenced. AML/transaction monitoring on ML is the wedge.", hook: "\"AML and transaction monitoring increasingly run on ML. Your compliance team needs to interrogate model outputs, not just trust them. Levy pays for that.\"", channel: "Email + LinkedIn" },
  { account: "Sage Group", name: "[Verify on LinkedIn]", role: "Chief People Officer", status: "to-verify", persona: "Economic Buyer", why: "~13k global, UK-HQ Newcastle. Public Copilot strategy. Newcastle HQ is off-radar for London-centric providers.", hook: "\"Sage Copilot's success depends on the 80% of your workforce who don't build it. London-centric providers won't deliver in Newcastle — that's our wedge.\"", channel: "Email + LinkedIn" },
];

interface AccountDetail {
  name: string;
  section: "A" | "B";
  pattern: string;
  cycle: string;
  hook: string;
  verified: string;
  color: string;
  structuralNote: string;
  displacement: string;
  opener: string;
  meddicc: { metric: string; eb: string; dm: string; dp: string; dc: string; champion: string; impliedPain: string };
  roi: { estLevyPot: number; estApprentices: number; avgCostPerApprentice: number; nationalPassRate: number; boomPassRate: number };
}

const ACCOUNT_DETAILS: AccountDetail[] = [
  {
    name: "Lloyds Banking Group", section: "A", pattern: "Pattern match: Moody's", cycle: "4–6 mo",
    hook: "Sameer Gupta starts as CDAIO in June 2026 — vendor reset window.",
    verified: "Sameer Gupta · Sharon Doherty · Ron van Kemenade", color: "#E8563A",
    structuralNote: "~60k UK staff. Top-tier levy contributor. Public AI colleague-fluency commitment. Regulated industry. Sameer Gupta joining as CDAIO in June 2026 from DBS Bank creates a vendor reset window.",
    displacement: "vs Multiverse incumbent",
    opener: "Lead with Moody's case study + welcome message to Sameer before his June start date.",
    meddicc: {
      metric: "AI fluency target for 12k+ colleagues (public commitment)",
      eb: "Sharon Doherty — Chief People & Places Officer",
      dm: "Director, Group L&D / Head of Data Academy (to verify)",
      dp: "Moody's case study — direct pattern match in financial services",
      dc: "Levy reform — 24 to 12 month expiry window; 25% co-investment makes quality a CFO line item",
      champion: "Sameer Gupta — incoming CDAIO, vendor reset window, needs internal allies",
      impliedPain: "AI fluency commitment at scale, levy underspend risk, incumbent provider quality gap",
    },
    roi: { estLevyPot: 15000000, estApprentices: 200, avgCostPerApprentice: 18000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Octopus Energy", section: "B", pattern: "Founder-led · AI is the moat", cycle: "4–8 wk",
    hook: "NO HR FUNCTION. Pitch CFO + COO + CTO instead of CPO.",
    verified: "Stuart Jackson · Margaret Cooney · James Eddison", color: "#EC4899",
    structuralNote: "CRITICAL: Greg Jackson stated publicly (BBC, 2021) that Octopus does not operate a human resources department. Don't pitch CHRO/CPO language. Buyer sits inside the operating org. ~£1M/year levy contribution at Octopus's scale.",
    displacement: "Greenfield — no incumbent",
    opener: "CFO owns data science — lead with Stuart Jackson. Angle: Kraken moat shrinks when only engineers can use it.",
    meddicc: {
      metric: "Kraken platform adoption across non-engineering workforce",
      eb: "Stuart Jackson — CFO & Co-Founder (owns finance + procurement + data science)",
      dm: "Margaret Cooney — COO (workforce capability rolls up to ops)",
      dp: "Moody's, Thermo Fisher, Nord Security — proven data/AI curriculum",
      dc: "No HR function = unconventional buying process; Kraken competitive moat depends on workforce fluency",
      champion: "Stuart Jackson — rare CFO who owns data science directly",
      impliedPain: "Kraken's competitive edge requires workforce-wide fluency, currently limited to engineering",
    },
    roi: { estLevyPot: 1000000, estApprentices: 30, avgCostPerApprentice: 15000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "AstraZeneca", section: "A", pattern: "Pattern match: Thermo Fisher", cycle: "3–5 mo",
    hook: "CHRO is the General Counsel — actual L&D buyer sits several layers below.",
    verified: "Pascal Soriot · Jeff Pott · Pam Cheng · Mene Pangalos", color: "#8B5CF6",
    structuralNote: "83k employees. UK-HQ, large R&D payroll. Public AI-driven R&D push. CHRO is held by their General Counsel (Jeff Pott) — a lawyer running HR at 83k people means actual L&D decisions sit several levels below.",
    displacement: "vs Multiverse / Corndel",
    opener: "Lead with Thermo Fisher case study. Angle: lab and ops staff needing AI tooling fluency, not just data scientists.",
    meddicc: {
      metric: "R&D AI tooling fluency across non-specialist staff",
      eb: "Jeff Pott — General Counsel + CHRO (budget owner, not buyer)",
      dm: "VP / SVP Enterprise Learning (to verify on LinkedIn)",
      dp: "Thermo Fisher — direct pattern match in life sciences",
      dc: "AI-driven R&D strategy requires workforce fluency beyond data scientists; levy historically allocated to grads",
      champion: "To identify — likely VP Enterprise Learning or Head of R&D Capability",
      impliedPain: "Mid-career cohort in labs/ops needs AI fluency — hidden in plain sight",
    },
    roi: { estLevyPot: 12000000, estApprentices: 150, avgCostPerApprentice: 18000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Tesco", section: "A", pattern: "Levy whale", cycle: "6+ mo",
    hook: "WARM PATH: Imran Nawaz (CFO) was at Tate & Lyle — existing Boom logo.",
    verified: "Ken Murphy · Imran Nawaz · Ashwin Prasad", color: "#0066CC",
    structuralNote: "Largest UK private employer. Biggest retail levy pot. Publicly criticised utilisation. Clubcard generates massive data but store/ops teams lack literacy to act on it.",
    displacement: "vs BPP / Kaplan framework incumbents",
    opener: "WARM PATH via Tate & Lyle relationship. Imran Nawaz was CFO there while Boom was engaged.",
    meddicc: {
      metric: "Levy utilisation rate (publicly criticised as low)",
      eb: "Imran Nawaz — CFO (warm path via Tate & Lyle)",
      dm: "Group L&D Director / Director of Colleague Learning (to verify)",
      dp: "Tate & Lyle — existing logo, warm intro available",
      dc: "12-month levy expiry makes largest UK retail levy pot a board-level urgency",
      champion: "Imran Nawaz — existing relationship from Tate & Lyle engagement",
      impliedPain: "Clubcard data capabilities not matched by store/ops workforce literacy",
    },
    roi: { estLevyPot: 20000000, estApprentices: 300, avgCostPerApprentice: 15000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "BT Group", section: "A", pattern: "Levy whale + restructure", cycle: "4–6 mo",
    hook: "Alison Wilcox (CHRO) + Peter Leukert (CDO) is the strongest two-person play.",
    verified: "Allison Kirkby · Alison Wilcox · Peter Leukert · Tom Meakin", color: "#6366F1",
    structuralNote: "~100k UK workforce. Mid-restructure — 40k-role transformation. Retraining-over-redundancy is a live board conversation. Legacy apprenticeship spend dominated by QA/BPP.",
    displacement: "vs QA Ltd / BPP framework incumbents",
    opener: "Coordinated two-thread: Alison Wilcox (CHRO, redeployment economics) + Peter Leukert (CDO, curriculum modernisation).",
    meddicc: {
      metric: "Redeployment rate vs redundancy rate in 40k-role restructure",
      eb: "Alison Wilcox — Chief People & Culture Officer",
      dm: "Head of Digital Skills Academy (to verify)",
      dp: "Moody's pass-rate advantage vs QA/BPP benchmarks; redeployment unit economics",
      dc: "Every redeployed colleague = avoided redundancy cost; pass-rate gap makes redeployment viable as a line item",
      champion: "Peter Leukert — new CDO, ex-Deutsche Telekom, curriculum modernisation conversation is open",
      impliedPain: "Legacy provider quality makes retraining-over-redundancy a hope, not a plan",
    },
    roi: { estLevyPot: 18000000, estApprentices: 250, avgCostPerApprentice: 16000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Guy's & St Thomas' NHS", section: "A", pattern: "New sector wedge", cycle: "6–9 mo",
    hook: "Slowest cycle. First win = sector case study.",
    verified: "All to verify on LinkedIn", color: "#059669",
    structuralNote: "NHS procurement is framework-driven, slow (6-9 months), and Multiverse is entrenched. Position as specialist alternative, not displacement. First trust win = sector case study for all NHS. 12-18 month strategic play.",
    displacement: "vs Multiverse NHS footprint",
    opener: "Position as specialist alternative to Multiverse — don't try to displace. Anchor on 10-Year Health Plan workforce mandate.",
    meddicc: {
      metric: "Levy utilisation rate (notoriously unspent NHS pots)",
      eb: "Deputy Chief People Officer (to verify)",
      dm: "Director of Workforce Development (to verify)",
      dp: "Data/AI specialism gives defensible answer for workforce mandate",
      dc: "10-Year Health Plan requires clinical AI literacy; generalist providers can't deliver specialist curriculum",
      champion: "CCIO (to verify) — clinical AI literacy is their mandate",
      impliedPain: "Clinical and ops staff using AI tools without formal competence framework",
    },
    roi: { estLevyPot: 8000000, estApprentices: 80, avgCostPerApprentice: 14000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Auto Trader", section: "B", pattern: "AI is the product", cycle: "6–10 wk",
    hook: "FTSE100 but small enough for CPO + CTO joint sponsorship.",
    verified: "All to verify", color: "#F59E0B",
    structuralNote: "~1,100 employees. FTSE-listed. Pure data business — the product IS AI. Small enough that CPO + CTO joint sponsorship = 6-10 week cycle.",
    displacement: "vs Cambridge Spark",
    opener: "Commercial and ops teams selling AI but aren't AI-fluent. Spark only helps engineers, Boom helps the rest.",
    meddicc: {
      metric: "AI literacy gap between engineering and commercial/ops teams",
      eb: "Chief People Officer (to verify)",
      dm: "CTO / Head of Data Platform (to verify)",
      dp: "Mentor calibre and breadth beyond engineering-only training",
      dc: "Product is AI but commercial team selling it lacks fluency; Cambridge Spark only serves engineers",
      champion: "To identify — likely CTO or Head of Data",
      impliedPain: "Revenue teams selling AI products they can't explain",
    },
    roi: { estLevyPot: 2000000, estApprentices: 40, avgCostPerApprentice: 15000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Trainline", section: "B", pattern: "New CEO · personalisation", cycle: "6–10 wk",
    hook: "Recent CEO change = budget mobility.",
    verified: "All to verify", color: "#14B8A6",
    structuralNote: "~1,200 employees. Recent CEO change = budget mobility window. Personalisation drives revenue but is treated as a black box outside engineering.",
    displacement: "Greenfield",
    opener: "Personalisation literacy outside engineering = fastest path to revenue impact, levy-funded.",
    meddicc: {
      metric: "Personalisation feature attach rate across non-engineering teams",
      eb: "Chief People Officer (to verify)",
      dm: "Chief Product Officer / Head of Data Science (to verify)",
      dp: "Levy-funded, no budget approval friction",
      dc: "New CEO mandate + revenue dependency on personalisation black box",
      champion: "To identify — likely CPO or Head of Data Science",
      impliedPain: "Revenue-critical AI treated as engineering-only capability",
    },
    roi: { estLevyPot: 2500000, estApprentices: 40, avgCostPerApprentice: 15000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Wise", section: "B", pattern: "Regulated fintech", cycle: "8–12 wk",
    hook: "AML/transaction-monitoring on ML. Sell to Risk + People joint.",
    verified: "All to verify", color: "#8B5CF6",
    structuralNote: "~6k+ employees. FCA regulated. Founder-influenced (Kristo Käärmann). AML and transaction monitoring increasingly run on ML — compliance team needs data fluency.",
    displacement: "Greenfield · regulated",
    opener: "Second-line compliance team needs to interrogate model outputs, not just trust them. Levy already pays for that path.",
    meddicc: {
      metric: "Second-line model challenge capability in compliance team",
      eb: "Chief People Officer (to verify)",
      dm: "Head of Compliance Tech / Director, Risk & Compliance (to verify)",
      dp: "Levy-funded compliance upskilling in regulated environment",
      dc: "AML/transaction monitoring on ML requires compliance team to challenge model outputs independently",
      champion: "To identify — Head of Compliance Tech is the wedge",
      impliedPain: "Compliance team trusting model outputs they can't interrogate",
    },
    roi: { estLevyPot: 5000000, estApprentices: 60, avgCostPerApprentice: 16000, nationalPassRate: 60, boomPassRate: 90 },
  },
  {
    name: "Sage Group", section: "B", pattern: "Off-radar HQ · Copilot", cycle: "8–12 wk",
    hook: "Newcastle HQ is off-radar for London-centric providers.",
    verified: "All to verify", color: "#6366F1",
    structuralNote: "~13k global, UK-HQ Newcastle. Public Copilot strategy. Sage hired a Chief AI Officer for the Copilot push. Newcastle HQ is off-radar for London-centric providers — geographical wedge.",
    displacement: "vs Multiverse incumbent footprint",
    opener: "Copilot's success depends on the 80% of workforce who don't build it. London providers won't deliver in Newcastle.",
    meddicc: {
      metric: "Copilot attach rate by trained vs untrained reps (measurable)",
      eb: "Chief People Officer (to verify)",
      dm: "Chief AI Officer / VP AI Product (to verify)",
      dp: "Newcastle delivery capability + Copilot rollout use case",
      dc: "Copilot revenue depends on non-engineering adoption; London providers can't deliver regionally",
      champion: "Chief AI Officer — Copilot success is their mandate",
      impliedPain: "80% of workforce can't use the product they're building",
    },
    roi: { estLevyPot: 6000000, estApprentices: 80, avgCostPerApprentice: 16000, nationalPassRate: 60, boomPassRate: 90 },
  },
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

type Tab = "landscape" | "accounts" | "contacts" | "sequence" | "plan" | "discovery" | "questions";

const TABS: { key: Tab; label: string }[] = [
  { key: "landscape", label: "Competitive Landscape" },
  { key: "accounts", label: "Target Accounts" },
  { key: "contacts", label: "Decision-Maker Map" },
  { key: "sequence", label: "Sequencing" },
  { key: "plan", label: "30-60-90" },
  { key: "discovery", label: "How I Find the Why" },
  { key: "questions", label: "Open Questions" },
];

/* ─── component ─── */

export default function BoomPrepClient() {
  const [tab, setTab] = useState<Tab>("landscape");
  const [expandedCompetitor, setExpandedCompetitor] = useState<number | null>(null);
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [contactFilter, setContactFilter] = useState<string>("all");
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [accountNotes, setAccountNotes] = useState<Record<string, string>>({});
  const [roiOverrides, setRoiOverrides] = useState<Record<string, Partial<AccountDetail["roi"]>>>({});

  const uniqueAccounts = Array.from(new Set(CONTACTS.map((c) => c.account)));

  const openAccount = (name: string) => {
    setSelectedAccount(name);
    setTab("accounts");
  };

  const acctDetail = ACCOUNT_DETAILS.find((a) => a.name === selectedAccount);
  const acctContacts = CONTACTS.filter((c) => c.account === selectedAccount);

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
                <div className="text-xs text-[#8B949E]">Pass rate</div>
                <div className="text-lg font-bold text-[#E8563A]">Above avg</div>
                <div className="text-xs text-[#8B949E]">vs UK national benchmark</div>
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
                onClick={() => { setTab(t.key); if (t.key !== "accounts") setSelectedAccount(null); }}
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

        {/* ── COMPETITIVE LANDSCAPE ── */}
        {tab === "landscape" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">01 · Competitive Landscape</h2>
              <p className="text-2xl font-bold">Three risk vectors. Three different plays.</p>
            </div>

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
                  <div className="border-t border-[#2D333B] px-6 py-4 bg-[#0D1117]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Boom&apos;s wedge</div>
                    <p className="text-sm text-[#C9D1D9]">{c.wedge}</p>
                  </div>
                  {expandedCompetitor === i && (
                    <div className="border-t border-[#E8563A]/30 px-6 py-4 bg-[#E8563A]/5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-2">Displacement script</div>
                      <p className="text-sm italic text-[#E8E6E3]">{c.displacement}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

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

        {/* ── TARGET ACCOUNTS ── */}
        {tab === "accounts" && !selectedAccount && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Target Accounts</h2>
              <p className="text-2xl font-bold">10 accounts. Two sections.</p>
              <p className="text-sm text-[#8B949E] mt-1">Section A = enterprise targets (long cycle). Section B = wildcards (faster decisions). Click any account to open the CRM view.</p>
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
                  {ACCOUNT_DETAILS.filter((a) => a.section === section).map((a, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedAccount(a.name)}
                      className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5 hover:border-[#E8563A]/50 transition-colors text-left group"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                        <h4 className="font-bold group-hover:text-[#E8563A] transition-colors">{a.name}</h4>
                        <span className="ml-auto text-[#484F58] group-hover:text-[#E8563A] transition-colors">→</span>
                      </div>
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{a.pattern}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{a.cycle}</span>
                      </div>
                      <p className="text-sm text-[#C9D1D9] mb-3">{a.hook}</p>
                      <div className="text-xs text-[#484F58]">
                        <span className="text-[#8B949E] font-medium">Verified: </span>{a.verified}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── ACCOUNT DETAIL VIEW ── */}
        {tab === "accounts" && selectedAccount && acctDetail && (
          <div className="space-y-8">
            {/* Back button */}
            <button onClick={() => setSelectedAccount(null)} className="text-sm text-[#8B949E] hover:text-[#E8563A] transition-colors flex items-center gap-1">
              ← All accounts
            </button>

            {/* Account header */}
            <div className="bg-[#161B22] border border-[#2D333B] rounded-xl p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: acctDetail.color }} />
                    <h2 className="text-2xl font-bold">{acctDetail.name}</h2>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${acctDetail.section === "A" ? "bg-[#E8563A]/20 text-[#E8563A]" : "bg-green-500/20 text-green-400"}`}>
                      Section {acctDetail.section}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{acctDetail.pattern}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{acctDetail.cycle}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{acctDetail.displacement}</span>
                  </div>
                </div>
                <div className="text-sm text-[#8B949E]">
                  {acctContacts.filter((c) => c.status === "verified").length} verified · {acctContacts.filter((c) => c.status === "to-verify").length} to verify
                </div>
              </div>
              <div className="mt-4 bg-[#0D1117] border border-[#2D333B] rounded-lg p-4">
                <p className="text-sm text-[#C9D1D9]">{acctDetail.structuralNote}</p>
              </div>
              <div className="mt-3 bg-[#E8563A]/5 border border-[#E8563A]/20 rounded-lg p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Opening play</div>
                <p className="text-sm text-[#E8E6E3]">{acctDetail.opener}</p>
              </div>
            </div>

            {/* MEDDICC */}
            <div>
              <h3 className="text-lg font-bold mb-4">MEDDICC Framework</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {([
                  { key: "M", label: "Metrics", value: acctDetail.meddicc.metric },
                  { key: "E", label: "Economic Buyer", value: acctDetail.meddicc.eb },
                  { key: "D", label: "Decision Maker", value: acctDetail.meddicc.dm },
                  { key: "D", label: "Decision Process", value: acctDetail.meddicc.dp },
                  { key: "I", label: "Identify Pain", value: acctDetail.meddicc.impliedPain },
                  { key: "C", label: "Champion", value: acctDetail.meddicc.champion },
                  { key: "C", label: "Competition", value: acctDetail.meddicc.dc },
                ] as const).map((m, i) => (
                  <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded bg-[#E8563A]/20 flex items-center justify-center text-xs font-bold text-[#E8563A]">{m.key}</span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">{m.label}</span>
                    </div>
                    <p className="text-sm text-[#C9D1D9]">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Decision makers */}
            <div>
              <h3 className="text-lg font-bold mb-4">Decision Makers</h3>
              <div className="space-y-3">
                {acctContacts.map((c, i) => (
                  <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden">
                    <div className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                        <div>
                          <h4 className="font-bold">{c.name}</h4>
                          <p className="text-sm text-[#8B949E]">{c.role}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                            c.status === "verified" ? "bg-green-500/20 text-green-400"
                              : c.status === "to-verify" ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-[#2D333B] text-[#8B949E]"
                          }`}>
                            {c.status === "verified" ? "Verified" : c.status === "to-verify" ? "To verify" : c.status}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#C9D1D9]">{c.persona}</span>
                          <span className="text-xs text-[#484F58]">{c.channel}</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#8B949E] mb-2">{c.why}</p>
                      <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-3">
                        <p className="text-sm italic text-[#C9D1D9]">{c.hook}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sequencing for this account */}
            <div>
              <h3 className="text-lg font-bold mb-4">Sequencing</h3>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {SEQUENCE_STEPS.map((s, i) => (
                  <div key={i} className="bg-[#161B22] border border-[#2D333B] rounded-lg p-3 text-center">
                    <div className="text-xs font-bold text-[#E8563A] mb-1">{s.day}</div>
                    <div className="text-xs font-medium">{s.action}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ROI Calculator */}
            {(() => {
              const defaults = acctDetail.roi;
              const overrides = roiOverrides[selectedAccount] || {};
              const levyPot = overrides.estLevyPot ?? defaults.estLevyPot;
              const apprentices = overrides.estApprentices ?? defaults.estApprentices;
              const costPer = overrides.avgCostPerApprentice ?? defaults.avgCostPerApprentice;
              const natRate = overrides.nationalPassRate ?? defaults.nationalPassRate;
              const boomRate = overrides.boomPassRate ?? defaults.boomPassRate;
              const coInvest = 0.25;

              const natFailures = Math.round(apprentices * (1 - natRate / 100));
              const boomFailures = Math.round(apprentices * (1 - boomRate / 100));
              const savedApprentices = natFailures - boomFailures;

              const totalSpend = apprentices * costPer;
              const overLevyNat = Math.max(0, totalSpend - levyPot);
              const overLevyBoom = Math.max(0, totalSpend - levyPot);
              const natCoInvestCost = overLevyNat * coInvest;
              const boomCoInvestCost = overLevyBoom * coInvest;

              const natWastedCost = natFailures * costPer * coInvest;
              const boomWastedCost = boomFailures * costPer * coInvest;
              const savedWaste = natWastedCost - boomWastedCost;

              const natRedoCost = natFailures * costPer;
              const boomRedoCost = boomFailures * costPer;
              const savedRedo = natRedoCost - boomRedoCost;

              const updateField = (field: string, val: number) => {
                setRoiOverrides({ ...roiOverrides, [selectedAccount]: { ...overrides, [field]: val } });
              };

              const fmt = (n: number) => n >= 1000000 ? `£${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `£${(n / 1000).toFixed(0)}k` : `£${n}`;

              return (
                <div>
                  <h3 className="text-lg font-bold mb-4">ROI Calculator</h3>
                  <div className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden">
                    {/* Inputs */}
                    <div className="p-5 border-b border-[#2D333B]">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-3">Adjust assumptions</div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div>
                          <label className="text-xs text-[#8B949E] block mb-1">Est. levy pot</label>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-[#484F58]">£</span>
                            <input type="number" value={levyPot} onChange={(e) => updateField("estLevyPot", Number(e.target.value))}
                              className="w-full bg-[#0D1117] border border-[#2D333B] rounded px-2 py-1.5 text-sm text-[#C9D1D9] focus:outline-none focus:border-[#E8563A]" />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-[#8B949E] block mb-1">Apprentices</label>
                          <input type="number" value={apprentices} onChange={(e) => updateField("estApprentices", Number(e.target.value))}
                            className="w-full bg-[#0D1117] border border-[#2D333B] rounded px-2 py-1.5 text-sm text-[#C9D1D9] focus:outline-none focus:border-[#E8563A]" />
                        </div>
                        <div>
                          <label className="text-xs text-[#8B949E] block mb-1">Cost / apprentice</label>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-[#484F58]">£</span>
                            <input type="number" value={costPer} onChange={(e) => updateField("avgCostPerApprentice", Number(e.target.value))}
                              className="w-full bg-[#0D1117] border border-[#2D333B] rounded px-2 py-1.5 text-sm text-[#C9D1D9] focus:outline-none focus:border-[#E8563A]" />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-[#8B949E] block mb-1">National pass %</label>
                          <input type="number" value={natRate} onChange={(e) => updateField("nationalPassRate", Number(e.target.value))}
                            className="w-full bg-[#0D1117] border border-[#2D333B] rounded px-2 py-1.5 text-sm text-[#C9D1D9] focus:outline-none focus:border-[#E8563A]" />
                        </div>
                        <div>
                          <label className="text-xs text-[#8B949E] block mb-1">Boom pass %</label>
                          <input type="number" value={boomRate} onChange={(e) => updateField("boomPassRate", Number(e.target.value))}
                            className="w-full bg-[#0D1117] border border-[#2D333B] rounded px-2 py-1.5 text-sm text-[#C9D1D9] focus:outline-none focus:border-[#E8563A]" />
                        </div>
                      </div>
                    </div>

                    {/* Results */}
                    <div className="p-5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-3">Under 25% co-investment (April 2026 reform)</div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-4 text-center">
                          <div className="text-xs text-[#8B949E] mb-1">National avg failures</div>
                          <div className="text-2xl font-bold text-red-400">{natFailures}</div>
                          <div className="text-xs text-[#484F58]">of {apprentices} apprentices</div>
                        </div>
                        <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-4 text-center">
                          <div className="text-xs text-[#8B949E] mb-1">Boom failures</div>
                          <div className="text-2xl font-bold text-green-400">{boomFailures}</div>
                          <div className="text-xs text-[#484F58]">of {apprentices} apprentices</div>
                        </div>
                        <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-4 text-center">
                          <div className="text-xs text-[#8B949E] mb-1">Apprentices saved</div>
                          <div className="text-2xl font-bold text-[#E8563A]">{savedApprentices}</div>
                          <div className="text-xs text-[#484F58]">fewer dropouts</div>
                        </div>
                        <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-4 text-center">
                          <div className="text-xs text-[#8B949E] mb-1">Pass rate delta</div>
                          <div className="text-2xl font-bold text-[#E8563A]">+{boomRate - natRate}%</div>
                          <div className="text-xs text-[#484F58]">vs national</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-[#E8563A]/5 border border-[#E8563A]/20 rounded-lg p-4">
                          <div className="text-xs font-semibold text-[#E8563A] mb-1">Wasted co-invest saved</div>
                          <div className="text-xl font-bold text-[#E8E6E3]">{fmt(savedWaste)}</div>
                          <div className="text-xs text-[#8B949E] mt-1">25% co-invest on each failed apprentice&apos;s cost, avoided by higher pass rate</div>
                        </div>
                        <div className="bg-[#E8563A]/5 border border-[#E8563A]/20 rounded-lg p-4">
                          <div className="text-xs font-semibold text-[#E8563A] mb-1">Re-enrolment cost avoided</div>
                          <div className="text-xl font-bold text-[#E8E6E3]">{fmt(savedRedo)}</div>
                          <div className="text-xs text-[#8B949E] mt-1">Full cost of re-enrolling failed apprentices to reach target headcount</div>
                        </div>
                        <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-4">
                          <div className="text-xs font-semibold text-green-400 mb-1">Total financial impact</div>
                          <div className="text-xl font-bold text-[#E8E6E3]">{fmt(savedWaste + savedRedo)}</div>
                          <div className="text-xs text-[#8B949E] mt-1">Combined savings from higher pass rates — the CFO line item</div>
                        </div>
                      </div>

                      <p className="text-xs text-[#484F58] mt-4 italic">Estimates based on assumed levy contribution and cohort size. Adjust inputs above to model different scenarios. Use in outreach: &ldquo;your pass-rate gap is costing you roughly {fmt(savedWaste + savedRedo)} in wasted levy and re-enrolment.&rdquo;</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Notes */}
            <div>
              <h3 className="text-lg font-bold mb-4">Notes</h3>
              <textarea
                value={accountNotes[selectedAccount] || ""}
                onChange={(e) => setAccountNotes({ ...accountNotes, [selectedAccount]: e.target.value })}
                placeholder="Add notes about this account..."
                className="w-full bg-[#0D1117] border border-[#2D333B] rounded-xl p-4 text-sm text-[#C9D1D9] placeholder-[#484F58] focus:outline-none focus:border-[#E8563A] min-h-[120px] resize-y"
              />
            </div>
          </div>
        )}

        {/* ── DECISION-MAKER MAP ── */}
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
                        <button onClick={() => openAccount(c.account)} className="text-xs text-[#8B949E] hover:text-[#E8563A] mb-1 transition-colors">{c.account} →</button>
                        <h3 className="text-lg font-bold">{c.name}</h3>
                        <p className="text-sm text-[#8B949E]">{c.role}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                          c.status === "verified" ? "bg-green-500/20 text-green-400"
                            : c.status === "to-verify" ? "bg-yellow-500/20 text-yellow-400"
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

        {/* ── SEQUENCING ── */}
        {tab === "sequence" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">05 · Sequencing Rule</h2>
              <p className="text-2xl font-bold">Every account, no exceptions</p>
            </div>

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

            <div className="bg-[#E8563A]/5 border border-[#E8563A]/20 rounded-xl p-5">
              <p className="text-sm text-[#E8563A] font-semibold mb-1">Cardinal rule</p>
              <p className="text-sm text-[#C9D1D9]">
                Never multi-thread the same account on the same day. They talk. Carpet-bombing kills credibility — especially in regulated firms (Lloyds, NHS).
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Per-account displacement angle & opener</h3>
              <select
                value={accountFilter}
                onChange={(e) => setAccountFilter(e.target.value)}
                className="bg-[#161B22] border border-[#2D333B] rounded-lg px-3 py-2 text-sm text-[#C9D1D9] mb-4 focus:outline-none focus:border-[#E8563A]"
              >
                <option value="all">All accounts</option>
                {ACCOUNT_DETAILS.map((a) => (
                  <option key={a.name} value={a.name}>{a.name}</option>
                ))}
              </select>

              <div className="space-y-3">
                {ACCOUNT_DETAILS
                  .filter((a) => accountFilter === "all" || a.name === accountFilter)
                  .map((a, i) => (
                    <button key={i} onClick={() => openAccount(a.name)} className="w-full bg-[#161B22] border border-[#2D333B] rounded-xl p-5 text-left hover:border-[#E8563A]/50 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                        <span className="font-bold">{a.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">{a.displacement}</span>
                        <span className="ml-auto text-[#484F58] hover:text-[#E8563A]">→</span>
                      </div>
                      <p className="text-sm italic text-[#C9D1D9]">{a.opener}</p>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 30-60-90 PLAN ── */}
        {tab === "plan" && (
          <div className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-1">06 · 30-60-90 Day Plan</h2>
              <p className="text-2xl font-bold">First quarter at Boom</p>
            </div>

            {/* Operating principle */}
            <div className="bg-[#161B22] border border-[#2D333B] rounded-xl p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-3">Operating Principle</div>
              <p className="text-[#C9D1D9] leading-relaxed">
                The first 90 days aren&apos;t about closing — they&apos;re about validating ICP, finding warm paths, and building enough early conviction in 2–3 accounts that Q2 has compounding momentum. Every commitment below references a real account and a real person. No generic milestones.
              </p>
            </div>

            {/* Three columns */}
            <div className="grid gap-6 lg:grid-cols-3">

              {/* Days 1-30 */}
              <div className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden">
                <div className="bg-[#E8563A]/10 border-b border-[#E8563A]/20 px-6 py-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Days 1–30</div>
                  <p className="text-lg font-bold">Listen & Open</p>
                  <p className="text-sm italic text-[#8B949E] mt-1 font-serif">&ldquo;Listen, validate, get into five active conversations&rdquo;</p>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">Internal</div>
                    <ul className="space-y-2 text-sm text-[#C9D1D9]">
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Shadow 3+ existing customer calls (Moody&apos;s, Thermo Fisher, Nord Security) to learn the pitch and objection patterns</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Map Boom&apos;s existing pipeline — who&apos;s warm, who&apos;s stalled, where are the gaps</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Learn the Turing College LMS inside out — do the apprentice experience end-to-end</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Build the pass-rate advantage slide deck with co-investment cost modelling for enterprise CFOs — confirm exact published figures before using specific numbers</li>
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">Account Work</div>
                    <ul className="space-y-2 text-sm text-[#C9D1D9]">
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>LinkedIn-verify <strong>Sameer Gupta</strong> (Lloyds) and send the welcome message before his June start date — this window closes fast</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Test the <strong>Imran Nawaz / Tate & Lyle</strong> warm path into Tesco — use existing relationship to get a conversation, not a pitch</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Open <strong>Octopus Energy</strong> via <strong>Stuart Jackson</strong> (CFO who owns data science) — shortest path to a decision in the entire list</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Open <strong>BT Group</strong> via <strong>Alison Wilcox + Peter Leukert</strong> as a coordinated two-thread — redeployment economics + curriculum modernisation</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Verify all &ldquo;to verify&rdquo; contacts on LinkedIn across all 10 accounts — complete the decision-maker map</li>
                    </ul>
                  </div>
                </div>
                <div className="border-t border-[#2D333B] px-6 py-4 bg-[#0D1117]">
                  <p className="text-sm italic text-[#8B949E] font-serif">&ldquo;Day 30 target: 5 active conversations with named decision makers across 4+ accounts. Internal knowledge sufficient to run a demo without support.&rdquo;</p>
                </div>
              </div>

              {/* Days 31-60 */}
              <div className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden">
                <div className="bg-[#E8563A]/10 border-b border-[#E8563A]/20 px-6 py-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Days 31–60</div>
                  <p className="text-lg font-bold">Discover & Qualify</p>
                  <p className="text-sm italic text-[#8B949E] mt-1 font-serif">&ldquo;Turn conversations into qualified pipeline with MEDDICC rigour&rdquo;</p>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">Discovery</div>
                    <ul className="space-y-2 text-sm text-[#C9D1D9]">
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Full MEDDICC discovery on the 5 active accounts — map Economic Buyer, Decision Process, and Champion for each</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Push <strong>Octopus Energy</strong> and <strong>Lloyds</strong> to demo / stakeholder mapping — these are the two fastest paths to revenue</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Build commercial proposals for the 2 most advanced accounts — co-investment modelling, cohort sizing, ROI framework</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>If <strong>Sharon Doherty</strong> (Lloyds) responds to the &ldquo;futureproofing skills&rdquo; hook, coordinate with <strong>Sameer Gupta</strong> for a joint meeting</li>
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">Pipeline Build</div>
                    <ul className="space-y-2 text-sm text-[#C9D1D9]">
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Open Section B wildcards: <strong>Auto Trader</strong> (CPO + CTO joint), <strong>Trainline</strong> (new CEO window), <strong>Wise</strong> (compliance angle)</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Begin the slow-cycle NHS play — initial outreach to <strong>Guy&apos;s & St Thomas&apos;</strong> Workforce Development</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Target 10 active pipeline conversations across enterprise + wildcard accounts</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Test the <strong>Sage Group</strong> Newcastle geographical wedge — if London-centric providers genuinely can&apos;t deliver there, this account accelerates</li>
                    </ul>
                  </div>
                </div>
                <div className="border-t border-[#2D333B] px-6 py-4 bg-[#0D1117]">
                  <p className="text-sm italic text-[#8B949E] font-serif">&ldquo;Day 60 target: 10 active pipeline, 2 in late-stage discovery with commercial proposals built. Clear view of which accounts are real and which need to be replaced.&rdquo;</p>
                </div>
              </div>

              {/* Days 61-90 */}
              <div className="bg-[#161B22] border border-[#2D333B] rounded-xl overflow-hidden">
                <div className="bg-[#E8563A]/10 border-b border-[#E8563A]/20 px-6 py-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#E8563A] mb-1">Days 61–90</div>
                  <p className="text-lg font-bold">Close & Refine</p>
                  <p className="text-sm italic text-[#8B949E] mt-1 font-serif">&ldquo;First revenue conviction, ICP validation, and account list rebalancing&rdquo;</p>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">Closing Motion</div>
                    <ul className="space-y-2 text-sm text-[#C9D1D9]">
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>1 deal in commercial terms — most likely <strong>Octopus Energy</strong> (shortest cycle, greenfield, founder-led decision-making)</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>1 deal in pilot scoping — most likely <strong>Lloyds</strong> or <strong>BT</strong> (enterprise pace but strong multi-thread engagement)</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Build the &ldquo;first 90 days&rdquo; case study from the fastest-moving account — this becomes the Q2 sales weapon</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Establish reference-ability from Moody&apos;s / Thermo Fisher for enterprise prospects who need social proof</li>
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">Strategic Positioning</div>
                    <ul className="space-y-2 text-sm text-[#C9D1D9]">
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Submit ICP refinement doc — which industries, company sizes, and buying personas actually convert vs the hypothesis</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Rebalance account list if wildcards (Section B) land faster than enterprise — double down on what works, not what looks impressive</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Map the April 2026 reform impact on competitor positioning — which incumbents are losing deals and why</li>
                      <li className="flex gap-2"><span className="text-[#E8563A] mt-0.5">•</span>Build Q2 territory plan with account prioritisation informed by 90 days of real data, not pre-discovery hypotheses</li>
                    </ul>
                  </div>
                </div>
                <div className="border-t border-[#2D333B] px-6 py-4 bg-[#0D1117]">
                  <p className="text-sm italic text-[#8B949E] font-serif">&ldquo;Day 90 target: 1 in commercial terms, 1 in pilot scoping, ICP validated with real data, Q2 plan built on evidence not assumptions.&rdquo;</p>
                </div>
              </div>
            </div>

            {/* KPI strip */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#8B949E] mb-4">Measurable Targets</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { day: "Day 30", metric: "5", label: "active conversations" },
                  { day: "Day 60", metric: "10", label: "active pipeline" },
                  { day: "Day 60", metric: "2", label: "late-stage discovery" },
                  { day: "Day 90", metric: "1", label: "in commercial terms" },
                  { day: "Day 90", metric: "1", label: "in pilot scoping" },
                ].map((k, i) => (
                  <div key={i} className="bg-[#0D1117] border border-[#2D333B] rounded-xl p-4 text-center">
                    <div className="text-xs text-[#8B949E] mb-1">{k.day}</div>
                    <div className="text-3xl font-bold text-[#E8563A]">{k.metric}</div>
                    <div className="text-xs text-[#8B949E] mt-1">{k.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Risks strip */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#8B949E] mb-4">What forces a re-plan</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5">
                  <div className="text-sm font-bold text-[#E8E6E3] mb-2">&ldquo;If 80% of pipeline is inbound&rdquo;</div>
                  <p className="text-sm text-[#C9D1D9] mb-3">
                    The target account list assumes outbound is the primary motion. If inbound dominates, the named accounts above are de-prioritised and the job becomes qualifying and routing inbound demand, not hunting.
                  </p>
                  <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-3">
                    <div className="text-xs font-semibold text-[#E8563A] mb-1">Adjustment</div>
                    <p className="text-xs text-[#8B949E]">Reweight toward warm-intro orchestration over cold targeting. Account list becomes a prioritisation filter for inbound, not a hunting map.</p>
                  </div>
                </div>
                <div className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5">
                  <div className="text-sm font-bold text-[#E8E6E3] mb-2">&ldquo;If average deal is &lt;£100k&rdquo;</div>
                  <p className="text-sm text-[#C9D1D9] mb-3">
                    Enterprise mega-accounts (Lloyds, BT, Tesco) assume £200k+ deal sizes that justify 4-6 month sales cycles. If real ACV is under £100k, the unit economics flip — wildcard mid-market accounts with faster cycles become the centre of gravity.
                  </p>
                  <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-3">
                    <div className="text-xs font-semibold text-[#E8563A] mb-1">Adjustment</div>
                    <p className="text-xs text-[#8B949E]">Section B wildcards (Octopus, Auto Trader, Trainline) move to primary. Section A becomes long-term strategic, not quarterly pipeline.</p>
                  </div>
                </div>
                <div className="bg-[#161B22] border border-[#2D333B] rounded-xl p-5">
                  <div className="text-sm font-bold text-[#E8E6E3] mb-2">&ldquo;If sales cycle is &gt;6 months&rdquo;</div>
                  <p className="text-sm text-[#C9D1D9] mb-3">
                    The Day 90 commercial-terms target assumes at least one account can move through discovery to proposal in a quarter. If real enterprise cycles are 6+ months, that target is unrealistic and setting it creates false expectations.
                  </p>
                  <div className="bg-[#0D1117] border border-[#2D333B] rounded-lg p-3">
                    <div className="text-xs font-semibold text-[#E8563A] mb-1">Adjustment</div>
                    <p className="text-xs text-[#8B949E]">Reset Day 90 to &ldquo;1 at proposal stage, 2 at qualified opportunity&rdquo; and communicate the adjusted timeline early — before it looks like a miss.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── HOW I FIND THE WHY ── */}
        {tab === "discovery" && (
          <div className="max-w-3xl mx-auto space-y-12 py-4">

            {/* Intro */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#E8563A] mb-6">How I find the why</h2>
              <p className="text-lg leading-relaxed text-[#C9D1D9] italic font-serif">
                &ldquo;Discovery isn&apos;t about asking questions. It&apos;s about getting the buyer to say the cost out loud, in their own words, while I sit with it. The &lsquo;why&rsquo; is never the first answer. It sits two or three layers below what someone says to a vendor on a first call.&rdquo;
              </p>
            </div>

            {/* The four layers */}
            <div>
              <h3 className="text-lg font-bold mb-6">The four layers</h3>
              <p className="text-sm text-[#8B949E] mb-6">How a Lloyds conversation actually moves.</p>
              <div className="space-y-0">
                <div className="bg-[#161B22] border border-[#2D333B] rounded-t-xl p-5 ml-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">Layer 1</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#8B949E]">Stated</span>
                  </div>
                  <p className="text-sm text-[#C9D1D9]">&ldquo;We want better data apprenticeship outcomes.&rdquo;</p>
                </div>
                <div className="bg-[#161B22] border-x border-b border-[#2D333B] p-5 ml-4 md:ml-8">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">Layer 2</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2D333B] text-[#C9D1D9]">Problem</span>
                  </div>
                  <p className="text-sm text-[#C9D1D9]">&ldquo;Our current pass rates aren&apos;t where we need them.&rdquo;</p>
                </div>
                <div className="bg-[#161B22] border-x border-b border-[#2D333B] p-5 ml-8 md:ml-16">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8B949E]">Layer 3</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#E8563A]/20 text-[#E8563A]">Impact</span>
                  </div>
                  <p className="text-sm text-[#C9D1D9]">&ldquo;It&apos;s making the audit committee nervous about our levy spend.&rdquo;</p>
                </div>
                <div className="bg-[#0D1117] border-x border-b border-[#E8563A]/30 rounded-b-xl p-5 ml-12 md:ml-24">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#E8563A]">Layer 4</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#E8563A]/20 text-[#E8563A] font-medium">The why</span>
                  </div>
                  <p className="text-[#E8E6E3] leading-relaxed">&ldquo;Honestly, my CHRO is going to be asked at the next board meeting why we&apos;ve spent £15m and can&apos;t show what colleagues can do as a result. I don&apos;t have an answer.&rdquo;</p>
                </div>
              </div>
              <p className="text-sm italic text-[#8B949E] mt-6 font-serif">Layer 4 is what closes the deal. Everything before it is description.</p>
            </div>

            {/* Three discovery moves */}
            <div>
              <h3 className="text-lg font-bold mb-6">Three discovery moves</h3>
              <div className="space-y-4">
                <div className="border-l-2 border-[#E8563A]/40 pl-5">
                  <p className="text-sm font-bold text-[#E8E6E3] mb-2">The &ldquo;and what does that mean?&rdquo; loop</p>
                  <p className="text-sm text-[#C9D1D9] leading-relaxed">Every time the buyer answers, ask what that answer means for them, their team, or their boss. Don&apos;t rephrase. Don&apos;t reflect it back. Push deeper. The instinct is to validate — resist it. The third &ldquo;and what does that mean?&rdquo; is where they stop giving you the vendor answer and start giving you the real one.</p>
                </div>
                <div className="border-l-2 border-[#E8563A]/40 pl-5">
                  <p className="text-sm font-bold text-[#E8E6E3] mb-2">&ldquo;Who else is watching this number?&rdquo;</p>
                  <p className="text-sm text-[#C9D1D9] leading-relaxed">The why often lives in the relationships around the buyer, not in the buyer themselves. Get them to describe the scrutiny they&apos;re under. A Head of L&D who says &ldquo;the board&rdquo; is giving you a different why than one who says &ldquo;my CFO asked me directly last week.&rdquo; The second one has urgency. The first one has a slide deck.</p>
                </div>
                <div className="border-l-2 border-[#E8563A]/40 pl-5">
                  <p className="text-sm font-bold text-[#E8E6E3] mb-2">The cost-of-perfection question</p>
                  <p className="text-sm text-[#C9D1D9] leading-relaxed">&ldquo;If this programme were going perfectly, what would your CHRO be saying about it at the next exec meeting?&rdquo; The gap between their answer and reality is the why. They describe the world they want. Then they sit in the silence of knowing they&apos;re not there. That silence is where the deal gets made.</p>
                </div>
              </div>
            </div>

            {/* How I know I've found it */}
            <div>
              <h3 className="text-lg font-bold mb-6">How I know I&apos;ve found it</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#E8563A] mt-2 flex-shrink-0" />
                  <p className="text-sm text-[#C9D1D9]"><span className="text-[#E8E6E3]">The buyer&apos;s voice changes</span> — &ldquo;honestly,&rdquo; &ldquo;between us,&rdquo; &ldquo;this is going to sound...&rdquo;</p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#E8563A] mt-2 flex-shrink-0" />
                  <p className="text-sm text-[#C9D1D9]"><span className="text-[#E8E6E3]">They tell me something they wouldn&apos;t put in writing</span></p>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#E8563A] mt-2 flex-shrink-0" />
                  <p className="text-sm text-[#C9D1D9]"><span className="text-[#E8E6E3]">They ask me a question</span> — that&apos;s when I stop selling and start helping</p>
                </div>
              </div>
            </div>

            {/* Closing */}
            <div className="pt-4 pb-8">
              <p className="text-lg leading-relaxed text-[#C9D1D9] italic font-serif">
                &ldquo;The why is the only thing that survives procurement, churn, internal politics, and budget season. Everything else gets re-evaluated. If a buyer has named their why, they fight for the deal internally. If I&apos;ve only sold them a feature, they let it slip when something else gets in the way.&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* ── OPEN QUESTIONS ── */}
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
