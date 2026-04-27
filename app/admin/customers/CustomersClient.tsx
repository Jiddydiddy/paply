"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { toggleModule, applyModuleTemplate, addNote, onboardCustomer, generateMagicLink } from "./api";

interface Customer {
  id: string;
  name: string;
  plan: string;
  employee_count: number;
  joined: string;
  status: "active" | "trial" | "churned";
  active_recently: boolean;
  modules: string[];
  industry: string | null;
  region: string | null;
  pending_payroll: number;
  payday: number | null;
}

interface Lead {
  id: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  headcount: string | null;
  role: string | null;
  industry: string | null;
  source: string | null;
  funnel_stage: string;
  pipeline_stage: string;
  deal_value: number | null;
  notes: string | null;
  last_contacted_at: string | null;
  converted_at: string | null;
  lost_reason: string | null;
  created_at: string;
  calendly_clicked: boolean;
  booking_confirmed: boolean;
}

const PIPELINE_STAGES = [
  { value: "new", label: "New", color: "text-blue-400" },
  { value: "contacted", label: "Contacted", color: "text-yellow-400" },
  { value: "demo_booked", label: "Demo booked", color: "text-purple-400" },
  { value: "demo_done", label: "Demo done", color: "text-coral" },
  { value: "proposal_sent", label: "Proposal sent", color: "text-amber-400" },
  { value: "negotiating", label: "Negotiating", color: "text-orange-400" },
  { value: "won", label: "Won ✓", color: "text-green" },
  { value: "lost", label: "Lost", color: "text-red-400" },
  { value: "nurture", label: "Nurture", color: "text-cream-muted" },
] as const;

interface Stats {
  totalCustomers: number;
  activeThisWeek: number;
  trialCustomers: number;
  mrr: number;
  totalLeads: number;
}

interface Props {
  customers: Customer[];
  leads: Lead[];
  allModules: string[];
  stats: Stats;
}

type Tab = "modules" | "payroll" | "employees" | "activity" | "notes";

const PLAN_COLORS: Record<string, string> = {
  starter: "bg-surface-hover text-cream-muted",
  growth: "bg-coral-dim text-coral",
  scale: "bg-green-dim text-green",
  enterprise: "bg-blue-500/10 text-blue-400",
};

const STATUS_COLORS: Record<string, string> = {
  active: "text-green",
  trial: "text-yellow-400",
  churned: "text-red-400",
};

const MODULE_META: Record<string, { affects: string }> = {
  Payroll: { affects: "Employer" },
  "Salary Sacrifice": { affects: "Both" },
  "Benefits Marketplace": { affects: "Both" },
  "Earned Wage Access": { affects: "Both" },
  Discounts: { affects: "Employee" },
  "Rewards & Recognition": { affects: "Both" },
  "Employee Happiness": { affects: "Both" },
  Benchmarking: { affects: "Both" },
  "Advanced Reporting": { affects: "Employer" },
  "AI Assistant": { affects: "Employer" },
  "Candidate Management": { affects: "Employer" },
  "Time Management": { affects: "Both" },
  "Accountant Portal": { affects: "Employer" },
};

type View = "customers" | "leads";

export default function CustomersClient({ customers, leads, allModules, stats }: Props) {
  const [view, setView] = useState<View>("customers");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [localLeads, setLocalLeads] = useState(leads);
  const [tab, setTab] = useState<Tab>("modules");
  const [showOnboard, setShowOnboard] = useState(false);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLeads = localLeads.filter((l) =>
    (l.email + (l.company_name ?? "")).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-cream">
      {/* Top stats */}
      <div className="border-b border-surface-border px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-cream">Paply Admin — Customers</h1>
          <button
            onClick={() => setShowOnboard(true)}
            className="bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            + Onboard new customer
          </button>
        </div>
        <div className="grid grid-cols-5 gap-4">
          <StatCard label="Total customers" value={String(stats.totalCustomers)} />
          <StatCard label="Active this week" value={String(stats.activeThisWeek)} accent="green" />
          <StatCard label="Trial (no payment)" value={String(stats.trialCustomers)} accent="yellow" />
          <StatCard label="MRR estimate" value={`£${stats.mrr.toLocaleString()}`} accent="coral" />
          <StatCard label="Leads" value={String(stats.totalLeads)} />
        </div>

        {/* View switcher */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => { setView("customers"); setSelected(null); }}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${view === "customers" ? "bg-coral text-white" : "bg-surface text-cream-muted border border-surface-border hover:text-cream"}`}
          >
            Customers ({stats.totalCustomers})
          </button>
          <button
            onClick={() => { setView("leads"); setSelected(null); }}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${view === "leads" ? "bg-coral text-white" : "bg-surface text-cream-muted border border-surface-border hover:text-cream"}`}
          >
            Leads ({stats.totalLeads})
          </button>
        </div>
      </div>

      <div className="flex" style={{ height: "calc(100vh - 180px)" }}>
        {/* Left panel — customer list */}
        <div className="w-80 flex-shrink-0 border-r border-surface-border flex flex-col">
          <div className="p-3 border-b border-surface-border">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers…"
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {view === "customers" ? (
              <>
                {filtered.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setSelected(c); setTab("modules"); }}
                    className={`w-full text-left px-4 py-3 border-b border-surface-border/50 hover:bg-surface transition-colors ${
                      selected?.id === c.id ? "bg-surface" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {c.active_recently && (
                        <span className="w-2 h-2 rounded-full bg-green flex-shrink-0" />
                      )}
                      <span className="text-sm font-semibold text-cream truncate">{c.name}</span>
                      <span className={`text-[9px] font-bold uppercase rounded-full px-2 py-0.5 ml-auto flex-shrink-0 ${PLAN_COLORS[c.plan] ?? PLAN_COLORS.starter}`}>
                        {c.plan}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-cream-muted">
                      <span>{c.employee_count} employees</span>
                      <span className={STATUS_COLORS[c.status]}>{c.status}</span>
                      {c.pending_payroll > 0 && (
                        <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-1.5 py-0.5">
                          {c.pending_payroll} payroll
                        </span>
                      )}
                      <span className="ml-auto">{new Date(c.joined).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" })}</span>
                    </div>
                  </button>
                ))}
                {filtered.length === 0 && (
                  <p className="text-sm text-cream-muted p-4 text-center">No customers match.</p>
                )}
              </>
            ) : (
              <>
                {filteredLeads.map((l) => {
                  const stage = PIPELINE_STAGES.find((s) => s.value === l.pipeline_stage) ?? PIPELINE_STAGES[0];
                  return (
                    <button
                      key={l.id}
                      onClick={() => { setSelectedLead(l); setSelected(null); }}
                      className={`w-full text-left px-4 py-3 border-b border-surface-border/50 hover:bg-surface transition-colors ${selectedLead?.id === l.id ? "bg-surface" : ""}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-cream truncate">{l.email}</span>
                        <span className={`text-[9px] font-bold uppercase rounded-full px-1.5 py-0.5 ${stage.color} bg-surface-hover border border-surface-border`}>
                          {stage.label}
                        </span>
                        {l.deal_value != null && (
                          <span className="text-[9px] font-mono text-green ml-auto">£{l.deal_value.toLocaleString()}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-cream-muted">
                        <span>{l.company_name ?? "—"}</span>
                        <span>{l.headcount ?? "—"} people</span>
                        <span className="ml-auto">{new Date(l.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" })}</span>
                      </div>
                    </button>
                  );
                })}
                {filteredLeads.length === 0 && (
                  <p className="text-sm text-cream-muted p-4 text-center">No leads match.</p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right panel — detail */}
        <div className="flex-1 overflow-y-auto">
          {!selected && !selectedLead ? (
            <div className="flex items-center justify-center h-full text-cream-muted text-sm">
              Select a customer or lead from the list
            </div>
          ) : selectedLead ? (
            <LeadDetail
              lead={selectedLead}
              onUpdate={(updated) => {
                setSelectedLead(updated);
                setLocalLeads((prev) => prev.map((l) => l.id === updated.id ? updated : l));
              }}
            />
          ) : selected ? (
            <CustomerDetail
              customer={selected}
              allModules={allModules}
              tab={tab}
              setTab={setTab}
            />
          ) : null}
        </div>
      </div>

      {showOnboard && <OnboardModal onClose={() => setShowOnboard(false)} />}
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: string }) {
  const color = accent === "green" ? "text-green" : accent === "yellow" ? "text-yellow-400" : accent === "coral" ? "text-coral" : "text-cream";
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-4">
      <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-bold font-display ${color}`}>{value}</p>
    </div>
  );
}

// ─── Customer detail ──────────────────────────────────────────────────────────

function CustomerDetail({
  customer,
  allModules,
  tab,
  setTab,
}: {
  customer: Customer;
  allModules: string[];
  tab: Tab;
  setTab: (t: Tab) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [magicUrl, setMagicUrl] = useState<string | null>(null);

  async function handleMagicLink() {
    // Find an email for this org — we need to look it up
    const result = await generateMagicLink(customer.name);
    if ("url" in result && result.url) {
      setMagicUrl(result.url);
      navigator.clipboard.writeText(result.url).catch(() => {});
    }
  }

  const tabs: { key: Tab; label: string; badge?: number }[] = [
    { key: "modules", label: "Modules" },
    { key: "payroll", label: "Payroll", badge: customer.pending_payroll },
    { key: "employees", label: "Employees" },
    { key: "activity", label: "Activity" },
    { key: "notes", label: "Notes" },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-xl font-bold text-cream">{customer.name}</h2>
            <span className={`text-[10px] font-bold uppercase rounded-full px-2.5 py-0.5 ${PLAN_COLORS[customer.plan] ?? PLAN_COLORS.starter}`}>
              {customer.plan}
            </span>
          </div>
          <p className="text-xs text-cream-muted">
            {customer.employee_count} employees · {customer.industry ?? "—"} · {customer.region ?? "—"} · Joined {new Date(customer.joined).toLocaleDateString("en-GB")}
          </p>
        </div>
      </div>

      {magicUrl && (
        <div className="bg-green-dim border border-green/20 rounded-lg p-3 mb-4 text-xs text-cream">
          Magic link copied to clipboard:
          <input readOnly value={magicUrl} className="w-full bg-background border border-surface-border rounded px-2 py-1 mt-1 text-[10px] font-mono text-cream" onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-hover rounded-xl p-1 mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              tab === t.key ? "bg-surface text-cream shadow-sm" : "text-cream-muted hover:text-cream"
            }`}
          >
            {t.label}
            {t.badge ? (
              <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 rounded-full px-1.5 py-0.5 leading-none">{t.badge}</span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === "modules" && (
        <ModulesTab
          orgId={customer.id}
          activeModules={customer.modules}
          allModules={allModules}
        />
      )}
      {tab === "payroll" && <PayrollTab orgId={customer.id} orgName={customer.name} payday={customer.payday} />}
      {tab === "employees" && <EmployeesTab orgId={customer.id} />}
      {tab === "activity" && <ActivityTab orgId={customer.id} />}
      {tab === "notes" && <NotesTab orgId={customer.id} />}
    </div>
  );
}

// ─── Modules tab ──────────────────────────────────────────────────────────────

function ModulesTab({
  orgId,
  activeModules: initial,
  allModules,
}: {
  orgId: string;
  activeModules: string[];
  allModules: string[];
}) {
  const [active, setActive] = useState(new Set(initial));
  const [isPending, startTransition] = useTransition();

  function handleToggle(name: string) {
    const enabled = !active.has(name);
    const next = new Set(active);
    if (enabled) next.add(name);
    else next.delete(name);
    setActive(next);
    startTransition(() => {
      toggleModule(orgId, name, enabled);
    });
  }

  function handleTemplate(template: "starter" | "growth" | "full" | "none") {
    startTransition(async () => {
      await applyModuleTemplate(orgId, template);
      window.location.reload();
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => handleTemplate("full")} className="text-xs bg-green-dim text-green border border-green/20 px-3 py-1.5 rounded-lg font-semibold hover:bg-green/20 transition-colors">Enable all</button>
        <button onClick={() => handleTemplate("none")} className="text-xs bg-surface-hover text-cream-muted border border-surface-border px-3 py-1.5 rounded-lg font-semibold hover:text-cream transition-colors">Disable all</button>
        <select
          onChange={(e) => {
            if (e.target.value) handleTemplate(e.target.value as "starter" | "growth" | "full");
            e.target.value = "";
          }}
          className="text-xs bg-surface border border-surface-border text-cream rounded-lg px-3 py-1.5 outline-none"
          defaultValue=""
        >
          <option value="" disabled>Apply template…</option>
          <option value="starter">Starter pack</option>
          <option value="growth">Growth pack</option>
          <option value="full">Full access</option>
        </select>
        {isPending && <span className="text-[10px] text-cream-muted animate-pulse">Saving…</span>}
      </div>

      <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border">
              <th className="px-4 py-2.5 text-left text-[10px] font-medium text-cream-muted uppercase tracking-wider">Module</th>
              <th className="px-4 py-2.5 text-center text-[10px] font-medium text-cream-muted uppercase tracking-wider w-20">Active</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-medium text-cream-muted uppercase tracking-wider w-24">Affects</th>
            </tr>
          </thead>
          <tbody>
            {allModules.map((name) => {
              const on = active.has(name);
              const meta = MODULE_META[name];
              return (
                <tr key={name} className="border-b border-surface-border/50 last:border-0">
                  <td className="px-4 py-2.5 text-sm text-cream">{name}</td>
                  <td className="px-4 py-2.5 text-center">
                    <button
                      onClick={() => handleToggle(name)}
                      className={`w-10 h-5 rounded-full relative transition-colors ${on ? "bg-green" : "bg-surface-hover border border-surface-border"}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${on ? "left-[22px]" : "left-0.5"}`} />
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-[10px] text-cream-muted">{meta?.affects ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Payroll tab ──────────────────────────────────────────────────────────────

function PayrollTab({ orgId, orgName, payday }: { orgId: string; orgName: string; payday: number | null }) {
  const [data, setData] = useState<{
    pending_changes: { id: string; change_type: string; effective_date: string; notes: string; employee_name: string; created_at: string }[];
    employees: { id: string; name: string; gross_salary: number; employee_pension_pct: number; employer_pension_pct: number; status: string }[];
    org: { payroll_frequency?: string; pension_provider?: string };
  } | null>(null);

  useState(() => {
    fetch(`/api/admin/customers/payroll?orgId=${orgId}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setData({ pending_changes: [], employees: [], org: {} }));
  });

  if (!data) return <p className="text-sm text-cream-muted">Loading payroll…</p>;

  const activeEmps = data.employees.filter((e) => e.status !== "inactive");
  const totalMonthlyGross = activeEmps.reduce((s, e) => s + e.gross_salary / 12, 0);
  const totalEmployerNI = activeEmps.reduce((s, e) => s + Math.max(0, (e.gross_salary - 5000) * 0.138) / 12, 0);

  const nextPayday = payday ?? 28;
  const now = new Date();
  const thisMonthPayday = new Date(now.getFullYear(), now.getMonth(), nextPayday);
  const nextPayDate = now <= thisMonthPayday ? thisMonthPayday : new Date(now.getFullYear(), now.getMonth() + 1, nextPayday);
  const daysUntilPayday = Math.max(0, Math.ceil((nextPayDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Headcount</p>
          <p className="text-lg font-bold text-cream">{activeEmps.length}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Monthly gross</p>
          <p className="text-lg font-bold text-cream font-mono">£{Math.round(totalMonthlyGross).toLocaleString()}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Employer NI</p>
          <p className="text-lg font-bold text-cream font-mono">£{Math.round(totalEmployerNI).toLocaleString()}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Next payday</p>
          <p className="text-lg font-bold text-cream">
            {daysUntilPayday}d
            <span className="text-xs text-cream-muted font-normal ml-1">
              ({nextPayDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" })})
            </span>
          </p>
        </div>
      </div>

      {/* Pending changes — the alert */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-cream">
            Pending payroll changes
            {data.pending_changes.length > 0 && (
              <span className="ml-2 text-xs font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-2 py-0.5">
                {data.pending_changes.length} to action
              </span>
            )}
          </h3>
        </div>

        {data.pending_changes.length === 0 ? (
          <div className="bg-surface border border-surface-border rounded-xl p-4 text-center">
            <p className="text-sm text-green">✓ No pending changes — payroll is clean for {orgName}</p>
          </div>
        ) : (
          <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Employee", "Type", "Effective", "Notes"].map((h) => (
                    <th key={h} className="px-4 py-2 text-left text-[10px] font-medium text-cream-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.pending_changes.map((c) => (
                  <tr key={c.id} className="border-b border-surface-border/50 last:border-0">
                    <td className="px-4 py-2 text-cream">{c.employee_name}</td>
                    <td className="px-4 py-2">
                      <span className={`text-[10px] font-bold uppercase rounded-full px-2 py-0.5 ${
                        c.change_type === "pension_change" ? "bg-coral-dim text-coral" :
                        c.change_type === "ewa_deduction" ? "bg-green-dim text-green" :
                        "bg-surface-hover text-cream-muted"
                      }`}>
                        {c.change_type.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-xs text-cream-muted">{c.effective_date}</td>
                    <td className="px-4 py-2 text-xs text-cream-muted truncate max-w-[200px]">{c.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full employee payroll table */}
      <div>
        <h3 className="text-sm font-semibold text-cream mb-3">Full payroll — {orgName}</h3>
        <div className="bg-surface border border-surface-border rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-surface-border">
                {["Employee", "Annual gross", "Monthly gross", "Emp pension %", "Er pension %", "Status"].map((h) => (
                  <th key={h} className="px-4 py-2 text-left text-[10px] font-medium text-cream-muted uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.employees.map((e) => (
                <tr key={e.id} className="border-b border-surface-border/50 last:border-0">
                  <td className="px-4 py-2 text-cream">{e.name}</td>
                  <td className="px-4 py-2 font-mono text-cream">£{e.gross_salary.toLocaleString()}</td>
                  <td className="px-4 py-2 font-mono text-cream-muted">£{Math.round(e.gross_salary / 12).toLocaleString()}</td>
                  <td className="px-4 py-2 font-mono text-cream-muted">{e.employee_pension_pct}%</td>
                  <td className="px-4 py-2 font-mono text-cream-muted">{e.employer_pension_pct}%</td>
                  <td className="px-4 py-2 text-xs text-cream-muted">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Employees tab ────────────────────────────────────────────────────────────

function EmployeesTab({ orgId }: { orgId: string }) {
  const [employees, setEmployees] = useState<{
    name: string;
    email: string;
    status: string;
    invited_at: string | null;
    financial_health_score: number | null;
  }[] | null>(null);

  useState(() => {
    fetch(`/api/admin/customers/employees?orgId=${orgId}`)
      .then((r) => r.json())
      .then((d) => setEmployees(d.employees ?? []))
      .catch(() => setEmployees([]));
  });

  if (employees === null) return <p className="text-sm text-cream-muted">Loading…</p>;
  if (employees.length === 0) return <p className="text-sm text-cream-muted">No employees yet.</p>;

  return (
    <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-border">
            {["Name", "Email", "Status", "Invited", "FHS"].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-[10px] font-medium text-cream-muted uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {employees.map((e, i) => (
            <tr key={i} className="border-b border-surface-border/50 last:border-0">
              <td className="px-4 py-2.5 text-cream">{e.name}</td>
              <td className="px-4 py-2.5 text-cream-muted text-xs">{e.email}</td>
              <td className="px-4 py-2.5 text-xs text-cream-muted">{e.status ?? "active"}</td>
              <td className="px-4 py-2.5 text-xs text-cream-muted">{e.invited_at ? "Yes" : "No"}</td>
              <td className="px-4 py-2.5 text-xs font-mono text-cream">{e.financial_health_score ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Activity tab ─────────────────────────────────────────────────────────────

function ActivityTab({ orgId }: { orgId: string }) {
  const [events, setEvents] = useState<{ type: string; detail: string; date: string }[] | null>(null);

  useState(() => {
    fetch(`/api/admin/customers/activity?orgId=${orgId}`)
      .then((r) => r.json())
      .then((d) => setEvents(d.events ?? []))
      .catch(() => setEvents([]));
  });

  if (events === null) return <p className="text-sm text-cream-muted">Loading…</p>;
  if (events.length === 0) return <p className="text-sm text-cream-muted">No activity yet.</p>;

  return (
    <div className="space-y-2">
      {events.map((ev, i) => (
        <div key={i} className="flex items-start gap-3 bg-surface border border-surface-border rounded-xl px-4 py-3">
          <span className="w-2 h-2 rounded-full bg-coral mt-1.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-cream">{ev.detail}</p>
            <p className="text-[10px] text-cream-muted mt-0.5">
              {new Date(ev.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Notes tab ────────────────────────────────────────────────────────────────

function NotesTab({ orgId }: { orgId: string }) {
  const [notes, setNotes] = useState<{ id: string; note: string; created_at: string }[] | null>(null);
  const [newNote, setNewNote] = useState("");
  const [saving, setSaving] = useState(false);

  useState(() => {
    fetch(`/api/admin/customers/notes?orgId=${orgId}`)
      .then((r) => r.json())
      .then((d) => setNotes(d.notes ?? []))
      .catch(() => setNotes([]));
  });

  async function handleAdd() {
    if (!newNote.trim()) return;
    setSaving(true);
    await addNote(orgId, newNote.trim());
    setNewNote("");
    setSaving(false);
    // Refresh
    const res = await fetch(`/api/admin/customers/notes?orgId=${orgId}`);
    const d = await res.json();
    setNotes(d.notes ?? []);
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add a note…"
          className="flex-1 bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
          onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
        />
        <button
          onClick={handleAdd}
          disabled={saving || !newNote.trim()}
          className="bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          {saving ? "…" : "Add"}
        </button>
      </div>
      {notes === null ? (
        <p className="text-sm text-cream-muted">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="text-sm text-cream-muted">No notes yet.</p>
      ) : (
        <div className="space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="bg-surface border border-surface-border rounded-xl px-4 py-3">
              <p className="text-sm text-cream">{n.note}</p>
              <p className="text-[10px] text-cream-muted mt-1">
                {new Date(n.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Lead detail panel ────────────────────────────────────────────────────────

interface LeadActivityItem {
  id: string;
  type: string;
  detail: string | null;
  email_subject: string | null;
  email_to: string | null;
  created_at: string;
}

function LeadDetail({ lead, onUpdate }: { lead: Lead; onUpdate: (l: Lead) => void }) {
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [dealValue, setDealValue] = useState(lead.deal_value?.toString() ?? "");
  const [notesSaved, setNotesSaved] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showEmailCompose, setShowEmailCompose] = useState(false);
  const [activity, setActivity] = useState<LeadActivityItem[] | null>(null);

  // Reset when lead changes
  useEffect(() => {
    setNotes(lead.notes ?? "");
    setDealValue(lead.deal_value?.toString() ?? "");
    setNotesSaved(true);
    setShowEmailCompose(false);
    // Load activity
    fetch(`/api/admin/customers/leads/activity?leadId=${lead.id}`)
      .then((r) => r.json())
      .then((d) => setActivity(d.activity ?? []))
      .catch(() => setActivity([]));
  }, [lead.id, lead.notes, lead.deal_value]);

  async function updateField(field: string, value: unknown) {
    setSaving(true);
    await fetch("/api/admin/customers/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: lead.id, [field]: value }),
    });
    onUpdate({ ...lead, [field]: value } as Lead);
    setSaving(false);
  }

  function autoSaveNotes(content: string) {
    setNotesSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      fetch("/api/admin/customers/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lead.id, notes: content }),
      }).then(() => {
        setNotesSaved(true);
        onUpdate({ ...lead, notes: content });
      });
    }, 1500);
  }

  const currentStage = PIPELINE_STAGES.find((s) => s.value === lead.pipeline_stage) ?? PIPELINE_STAGES[0];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-cream mb-1">{lead.company_name ?? lead.email}</h2>
        <p className="text-xs text-cream-muted">{lead.email}{lead.phone ? ` · ${lead.phone}` : ""}</p>
        <div className="flex items-center gap-3 mt-2 text-xs text-cream-muted">
          {lead.role && <span>{lead.role}</span>}
          {lead.industry && <span>· {lead.industry}</span>}
          {lead.headcount && <span>· {lead.headcount} people</span>}
          <span>· {new Date(lead.created_at).toLocaleDateString("en-GB")}</span>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent((lead.email.split("@")[0].replace(/[._]/g, " ") + " " + (lead.company_name ?? "")).trim())}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs bg-[#0A66C2] text-white px-3 py-1.5 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5"
        >
          Find on LinkedIn
        </a>
        <a
          href={`https://paply.io/for/${(lead.company_name ?? "company").toLowerCase().replace(/[^a-z0-9]+/g, "-")}?h=${lead.headcount ?? "20"}&i=${lead.industry ?? "professional+services"}&s=35000&utm_source=admin`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs bg-coral text-white px-3 py-1.5 rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          Their personalised page
        </a>
      </div>

      {/* Pipeline stage */}
      <div>
        <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest mb-2">Pipeline stage</p>
        <div className="flex flex-wrap gap-2">
          {PIPELINE_STAGES.map((s) => (
            <button
              key={s.value}
              onClick={() => updateField("pipeline_stage", s.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                lead.pipeline_stage === s.value
                  ? `${s.color} bg-surface border-current`
                  : "text-cream-muted bg-surface-hover border-surface-border hover:text-cream"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        {saving && <span className="text-[10px] text-cream-muted mt-1 inline-block">Saving…</span>}
      </div>

      {/* Deal value */}
      <div>
        <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest mb-2">Deal value (MRR)</p>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted text-sm">£</span>
            <input
              type="number"
              value={dealValue}
              onChange={(e) => setDealValue(e.target.value)}
              placeholder="e.g. 199"
              className="w-full bg-surface border border-surface-border rounded-lg pl-7 pr-3 py-2 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            />
          </div>
          <button
            onClick={() => updateField("deal_value", dealValue ? Number(dealValue) : null)}
            className="bg-coral text-white px-3 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Save
          </button>
        </div>
        <p className="text-[10px] text-cream-muted/70 mt-1">Monthly recurring revenue if they convert</p>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => updateField("last_contacted_at", new Date().toISOString())}
          className="text-xs bg-surface border border-surface-border text-cream px-3 py-1.5 rounded-lg hover:bg-surface-hover transition-colors"
        >
          Mark contacted now
        </button>
        {lead.pipeline_stage !== "won" && (
          <button
            onClick={() => {
              updateField("pipeline_stage", "won");
              updateField("converted_at", new Date().toISOString());
            }}
            className="text-xs bg-green-dim border border-green/20 text-green px-3 py-1.5 rounded-lg hover:bg-green/20 transition-colors"
          >
            Mark as won ✓
          </button>
        )}
        {lead.pipeline_stage !== "lost" && (
          <button
            onClick={() => updateField("pipeline_stage", "lost")}
            className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/20 transition-colors"
          >
            Mark as lost
          </button>
        )}
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Source</p>
          <p className="text-xs text-cream">{lead.source ?? "—"}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Calendly</p>
          <p className="text-xs text-cream">{lead.booking_confirmed ? "Booked ✓" : lead.calendly_clicked ? "Clicked" : "—"}</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Last contacted</p>
          <p className="text-xs text-cream">
            {lead.last_contacted_at
              ? new Date(lead.last_contacted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
              : "Never"}
          </p>
        </div>
      </div>

      {/* Email compose */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest">Email</p>
          <button
            onClick={() => setShowEmailCompose((v) => !v)}
            className="text-xs text-coral font-semibold hover:underline"
          >
            {showEmailCompose ? "Cancel" : "Compose email →"}
          </button>
        </div>
        {showEmailCompose && (
          <EmailCompose
            leadId={lead.id}
            to={lead.email}
            companyName={lead.company_name}
            onSent={() => {
              setShowEmailCompose(false);
              onUpdate({ ...lead, last_contacted_at: new Date().toISOString() });
              fetch(`/api/admin/customers/leads/activity?leadId=${lead.id}`)
                .then((r) => r.json())
                .then((d) => setActivity(d.activity ?? []));
            }}
          />
        )}
      </div>

      {/* Activity timeline */}
      <div>
        <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest mb-2">Activity</p>
        {activity === null ? (
          <p className="text-xs text-cream-muted">Loading…</p>
        ) : activity.length === 0 ? (
          <p className="text-xs text-cream-muted">No activity yet.</p>
        ) : (
          <div className="space-y-2">
            {activity.map((a) => {
              const icon = a.type === "email_sent" ? "📧" : a.type === "lead_captured" ? "🎯" : a.type === "stage_changed" ? "📋" : "📝";
              return (
                <div key={a.id} className="flex items-start gap-3 bg-surface border border-surface-border rounded-xl px-3 py-2.5">
                  <span className="text-sm mt-0.5">{icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-cream">
                      {a.type === "email_sent" ? (
                        <>Sent: <strong>{a.email_subject}</strong> to {a.email_to}</>
                      ) : (
                        a.detail ?? a.type
                      )}
                    </p>
                    {a.type === "email_sent" && a.detail && (
                      <p className="text-[10px] text-cream-muted mt-0.5 truncate">{a.detail}</p>
                    )}
                    <p className="text-[10px] text-cream-muted/70 mt-0.5">
                      {new Date(a.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Notes */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest">Notes</p>
          <span className="text-[10px] text-cream-muted">{notesSaved ? "Saved" : "Saving…"}</span>
        </div>
        <textarea
          value={notes}
          onChange={(e) => { setNotes(e.target.value); autoSaveNotes(e.target.value); }}
          rows={5}
          placeholder="Log calls, next steps, feedback from demos…"
          className="w-full bg-surface border border-surface-border rounded-xl px-4 py-3 text-sm text-cream resize-y outline-none focus:border-coral/40 placeholder:text-cream-muted/50 leading-relaxed"
        />
      </div>
    </div>
  );
}

// ─── Email compose ────────────────────────────────────────────────────────────

function EmailCompose({
  leadId,
  to,
  companyName,
  onSent,
}: {
  leadId: string;
  to: string;
  companyName: string | null;
  onSent: () => void;
}) {
  const [subject, setSubject] = useState(`Quick intro — Paply for ${companyName ?? "your team"}`);
  const [message, setMessage] = useState(
    `Hi there,\n\nI noticed ${companyName ?? "your company"} came through our site — I'd love to show you what Paply can do for your team.\n\nWe help UK SMEs see exactly what their people cost, benchmark salaries, and save on NI through salary sacrifice — all in one platform.\n\nWould you be free for a quick 15-min call this week?\n\nBest,\nJack`
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSend() {
    if (!subject.trim() || !message.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/customers/leads/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_id: leadId, to, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to send.");
        return;
      }
      onSent();
    } catch {
      setError("Network error.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-surface border border-surface-border rounded-xl p-4 space-y-3">
      <div>
        <p className="text-[10px] text-cream-muted mb-1">To: <span className="text-cream">{to}</span></p>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="w-full bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
        />
      </div>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={8}
        className="w-full bg-background border border-surface-border rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-coral/40 resize-y leading-relaxed"
      />
      <p className="text-[10px] text-cream-muted/70">Sent from: Jack Dewhurst &lt;jack@paply.io&gt; with your signature</p>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <button
        onClick={handleSend}
        disabled={sending}
        className="bg-coral text-white px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        {sending ? "Sending…" : "Send email"}
      </button>
    </div>
  );
}

// ─── Onboard modal ────────────────────────────────────────────────────────────

function OnboardModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    companyName: "",
    email: "",
    plan: "starter",
    industry: "",
    template: "full" as "starter" | "growth" | "full",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleCreate() {
    setSubmitting(true);
    setError("");
    const result = await onboardCustomer(form);
    if ("error" in result && result.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    setDone(true);
    setTimeout(() => window.location.reload(), 1500);
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface border border-surface-border rounded-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Onboard new customer</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream text-xl">×</button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <p className="text-green text-4xl mb-3">✓</p>
            <p className="text-cream font-semibold">Customer created</p>
            <p className="text-xs text-cream-muted mt-1">Welcome email sent. Refreshing…</p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            {step === 1 && (
              <>
                <div>
                  <label className="block text-xs font-medium text-cream-muted mb-1.5">Company name</label>
                  <input type="text" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-cream-muted mb-1.5">Employer email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-cream-muted mb-1.5">Plan</label>
                    <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none">
                      <option value="starter">Starter</option>
                      <option value="growth">Growth</option>
                      <option value="scale">Scale</option>
                      <option value="enterprise">Enterprise</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-cream-muted mb-1.5">Industry</label>
                    <input type="text" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Tech" className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50" />
                  </div>
                </div>
                <button
                  onClick={() => {
                    const trimmed = form.email.trim();
                    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
                      setError("Please enter a valid email address.");
                      return;
                    }
                    setForm({ ...form, email: trimmed, companyName: form.companyName.trim() });
                    setError("");
                    setStep(2);
                  }}
                  disabled={!form.companyName || !form.email}
                  className="w-full bg-coral text-white font-semibold py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
                >
                  Next — select modules
                </button>
                {error && step === 1 && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>
                )}
              </>
            )}
            {step === 2 && (
              <>
                <div>
                  <label className="block text-xs font-medium text-cream-muted mb-2">Module template</label>
                  {(["starter", "growth", "full"] as const).map((t) => (
                    <label key={t} className="flex items-center gap-3 mb-2 cursor-pointer">
                      <input type="radio" name="template" value={t} checked={form.template === t} onChange={() => setForm({ ...form, template: t })} className="accent-coral" />
                      <span className="text-sm text-cream capitalize">{t === "full" ? "Full access (all modules)" : `${t} pack`}</span>
                    </label>
                  ))}
                </div>
                {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
                <div className="flex gap-2">
                  <button onClick={() => setStep(1)} className="flex-1 border border-surface-border text-cream py-2.5 rounded-lg text-sm font-semibold hover:bg-surface-hover transition-colors">Back</button>
                  <button
                    onClick={handleCreate}
                    disabled={submitting}
                    className="flex-1 bg-coral text-white font-semibold py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
                  >
                    {submitting ? "Creating…" : "Create & send welcome"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
