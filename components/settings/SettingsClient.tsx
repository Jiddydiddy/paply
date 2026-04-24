"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  orgName: string;
  companiesHouseNumber: string | null;
  payeReference: string | null;
  hmrcVerified: boolean;
  userEmail: string;
  userId: string;
  planTier: string;
}

interface Team {
  id: string;
  name: string;
  members: number;
  color: string;
}

type SectionKey =
  | "organisation"
  | "branding"
  | "payroll"
  | "modules"
  | "teams"
  | "integrations"
  | "notifications"
  | "billing"
  | "danger";

// ─── Constants ────────────────────────────────────────────────────────────────

const PLAN_LABELS = {
  starter: { label: "Starter", color: "default" as const, price: "Free" },
  growth: { label: "Growth", color: "blue" as const, price: "£49/mo" },
  scale: { label: "Scale", color: "coral" as const, price: "£149/mo" },
  enterprise: { label: "Enterprise", color: "green" as const, price: "Custom" },
};

const TEAM_COLOR_PRESETS = ["#FF4D3D", "#00E27A", "#3B82F6", "#F59E0B", "#8B5CF6", "#EC4899"];

const INITIAL_TEAMS: Team[] = [
  { id: "1", name: "Engineering", members: 4, color: "#3B82F6" },
  { id: "2", name: "Sales", members: 3, color: "#FF4D3D" },
  { id: "3", name: "Operations", members: 5, color: "#00E27A" },
];

const NAV_ITEMS: { key: SectionKey; label: string }[] = [
  { key: "organisation", label: "Organisation" },
  { key: "branding", label: "Branding" },
  { key: "payroll", label: "Payroll settings" },
  { key: "modules", label: "Modules" },
  { key: "teams", label: "Team management" },
  { key: "integrations", label: "Integrations" },
  { key: "notifications", label: "Notifications" },
  { key: "billing", label: "Billing & plan" },
  { key: "danger", label: "Danger zone" },
];

// ─── Toggle switch ────────────────────────────────────────────────────────────

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${
        enabled ? "bg-coral" : "bg-surface-hover border border-surface-border"
      }`}
      aria-checked={enabled}
      role="switch"
    >
      <span
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
          enabled ? "translate-x-5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

// ─── Section: Organisation ────────────────────────────────────────────────────

function OrganisationSection({
  orgName,
  companiesHouseNumber,
  payeReference,
  hmrcVerified,
}: Pick<Props, "orgName" | "companiesHouseNumber" | "payeReference" | "hmrcVerified">) {
  const [name, setName] = useState(orgName);
  const [ch, setCh] = useState(companiesHouseNumber ?? "");
  const [paye, setPaye] = useState(payeReference ?? "");
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Organisation</h2>
        <p className="text-sm text-cream-muted">Your company details and HMRC registration.</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">Company name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">Companies House number</label>
          <input
            type="text"
            value={ch}
            onChange={(e) => setCh(e.target.value)}
            placeholder="e.g. 12345678"
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">PAYE reference</label>
          <input
            type="text"
            value={paye}
            onChange={(e) => setPaye(e.target.value)}
            placeholder="e.g. 123/AB12345"
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-cream-muted">HMRC verified</span>
          <Badge variant={hmrcVerified ? "green" : "yellow"}>
            {hmrcVerified ? "Verified" : "Pending"}
          </Badge>
        </div>
        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">Registered address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter registered address"
            rows={3}
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50 resize-none"
          />
        </div>
        <button
          onClick={handleSave}
          className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          {saved ? "Saved!" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

// ─── Section: Branding ────────────────────────────────────────────────────────

function BrandingSection() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Branding</h2>
        <p className="text-sm text-cream-muted">
          Customise how Paply looks for your employees.
        </p>
      </div>
      <p className="text-sm text-cream-muted">
        Logo, brand colours, display name, and the &ldquo;Powered by Paply&rdquo; toggle are
        managed on the dedicated branding page.
      </p>
      <a
        href="/settings/branding"
        className="inline-flex items-center gap-2 bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
      >
        Manage branding →
      </a>
    </div>
  );
}

// ─── Section: Payroll settings ────────────────────────────────────────────────

const PAYROLL_FREQUENCIES: { value: string; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "fortnightly", label: "Fortnightly" },
  { value: "monthly", label: "Monthly" },
  { value: "four_weekly", label: "4-weekly" },
];

const PENSION_PROVIDERS = [
  "NEST",
  "People's Pension",
  "Smart Pension",
  "Cushon",
  "Aviva",
  "Legal & General",
  "Scottish Widows",
  "Other",
];

function PayrollSection() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [frequency, setFrequency] = useState("monthly");
  const [payday, setPayday] = useState(28);
  const [provider, setProvider] = useState("");
  const [providerRef, setProviderRef] = useState("");
  const [providerEmail, setProviderEmail] = useState("");
  const [salarySacrificeEnabled, setSalarySacrificeEnabled] = useState(false);
  const [ewaEnabled, setEwaEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const orgId = user?.app_metadata?.organisation_id as string | undefined;
      if (!orgId) {
        setLoading(false);
        return;
      }
      const { data: org } = await supabase
        .from("organisations")
        .select("payroll_frequency, payday, pension_provider, pension_provider_ref, pension_provider_email, salary_sacrifice_enabled, ewa_enabled")
        .eq("id", orgId)
        .single();
      if (org) {
        setFrequency((org.payroll_frequency as string | null) ?? "monthly");
        setPayday((org.payday as number | null) ?? 28);
        setProvider((org.pension_provider as string | null) ?? "");
        setProviderRef((org.pension_provider_ref as string | null) ?? "");
        setProviderEmail((org.pension_provider_email as string | null) ?? "");
        setSalarySacrificeEnabled(!!(org.salary_sacrifice_enabled as boolean | null));
        setEwaEnabled(!!(org.ewa_enabled as boolean | null));
      }
      setLoading(false);
    })();
  }, []);

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/org/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payroll_frequency: frequency,
          payday,
          pension_provider: provider || null,
          pension_provider_ref: providerRef || null,
          pension_provider_email: providerEmail || null,
          salary_sacrifice_enabled: salarySacrificeEnabled,
          ewa_enabled: ewaEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save.");
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-cream-muted">Loading…</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Payroll &amp; pension</h2>
        <p className="text-sm text-cream-muted">
          Pay cycle and pension provider configuration. These feed into the
          payroll report and pension provider report automatically.
        </p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Pay frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
            >
              {PAYROLL_FREQUENCIES.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Payday (day of month)</label>
            <input
              type="number"
              min={1}
              max={31}
              value={payday}
              onChange={(e) => setPayday(Math.max(1, Math.min(31, parseInt(e.target.value) || 28)))}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">Pension provider</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
          >
            <option value="">Select provider…</option>
            {PENSION_PROVIDERS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">
            Employer pension reference number
          </label>
          <input
            type="text"
            value={providerRef}
            onChange={(e) => setProviderRef(e.target.value)}
            placeholder="e.g. EMP123456"
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
          />
          <p className="text-[11px] text-cream-muted/70 mt-1">
            Used on pension provider reports so submissions are routed to your employer account.
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-cream-muted mb-1.5">
            Pension provider contact email
          </label>
          <input
            type="email"
            value={providerEmail}
            onChange={(e) => setProviderEmail(e.target.value)}
            placeholder="e.g. contributions@thepeoplespension.co.uk"
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
          />
          <p className="text-[11px] text-cream-muted/70 mt-1">
            If set, you'll be able to email pension reports directly from Paply.
          </p>
        </div>

        {/* Toggles */}
        <div className="border-t border-surface-border pt-4 space-y-3">
          <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest">Feature toggles</p>
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm text-cream">Salary sacrifice</p>
              <p className="text-[11px] text-cream-muted/70">Allow employees to request pension contributions via salary sacrifice</p>
            </div>
            <button
              type="button"
              onClick={() => setSalarySacrificeEnabled((v) => !v)}
              className={`w-10 h-5 rounded-full relative transition-colors flex-shrink-0 ${salarySacrificeEnabled ? "bg-green" : "bg-surface-hover border border-surface-border"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${salarySacrificeEnabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </label>
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm text-cream">Earned wage access</p>
              <p className="text-[11px] text-cream-muted/70">Let employees draw up to 50% of earned salary before payday</p>
            </div>
            <button
              type="button"
              onClick={() => setEwaEnabled((v) => !v)}
              className={`w-10 h-5 rounded-full relative transition-colors flex-shrink-0 ${ewaEnabled ? "bg-green" : "bg-surface-hover border border-surface-border"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${ewaEnabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </label>
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

// ─── Section: Modules ─────────────────────────────────────────────────────────

const MODULE_LIST: { name: string; desc: string; comingSoon?: boolean }[] = [
  { name: "Benefits Marketplace", desc: "Health insurance, dental, wellbeing perks" },
  { name: "Salary Sacrifice", desc: "Cycle-to-work, EV, tech schemes" },
  { name: "Earned Wage Access", desc: "Employees draw earned wages before payday" },
  { name: "Discounts", desc: "Curated UK employee discount marketplace" },
  { name: "Rewards & Recognition", desc: "Peer recognition and reward points" },
  { name: "Employee Happiness", desc: "Pulse surveys and happiness tracking" },
  { name: "Benchmarking", desc: "Salary benchmarking by role, region, industry" },
  { name: "AI Assistant", desc: "Ada answers UK HR, payroll, and compliance questions" },
  { name: "Advanced Reporting", desc: "Custom reports and board packs" },
  { name: "Candidate Management", desc: "Job postings and applicant tracking", comingSoon: true },
  { name: "Time Management", desc: "Holiday requests, absence, clock-in/out", comingSoon: true },
  { name: "Accountant Portal", desc: "White-label portal for your accountant", comingSoon: true },
];

function ModulesSection() {
  const [loading, setLoading] = useState(true);
  const [activeModules, setActiveModules] = useState<Set<string>>(new Set());
  const [orgId, setOrgId] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const oid = user?.app_metadata?.organisation_id as string | undefined;
      if (!oid) { setLoading(false); return; }
      setOrgId(oid);

      const { data } = await supabase
        .from("organisation_modules")
        .select("modules!inner(name)")
        .eq("organisation_id", oid);

      const names = new Set(
        (data ?? []).map((row: { modules: { name: string } | { name: string }[] }) => {
          const mod = Array.isArray(row.modules) ? row.modules[0] : row.modules;
          return mod.name;
        })
      );
      setActiveModules(names);
      setLoading(false);
    })();
  }, []);

  async function handleToggle(moduleName: string) {
    if (!orgId) return;
    const enabling = !activeModules.has(moduleName);
    setToggling(moduleName);

    const next = new Set(activeModules);
    if (enabling) next.add(moduleName); else next.delete(moduleName);
    setActiveModules(next);

    try {
      const supabase = createClient();
      if (enabling) {
        // Need module id
        const { data: mod } = await supabase
          .from("modules")
          .select("id")
          .eq("name", moduleName)
          .single();
        if (mod) {
          const { data: { user } } = await supabase.auth.getUser();
          await supabase.from("organisation_modules").upsert({
            organisation_id: orgId,
            module_id: mod.id,
            activated_by: user?.id ?? null,
          }, { onConflict: "organisation_id,module_id" });
        }
      } else {
        const { data: mod } = await supabase
          .from("modules")
          .select("id")
          .eq("name", moduleName)
          .single();
        if (mod) {
          await supabase
            .from("organisation_modules")
            .delete()
            .eq("organisation_id", orgId)
            .eq("module_id", mod.id);
        }
      }
    } catch {
      // revert on failure
      const revert = new Set(activeModules);
      if (enabling) revert.delete(moduleName); else revert.add(moduleName);
      setActiveModules(revert);
    } finally {
      setToggling(null);
    }
  }

  if (loading) return <p className="text-sm text-cream-muted">Loading modules…</p>;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Modules</h2>
        <p className="text-sm text-cream-muted">
          Toggle features on and off for your organisation. Changes take effect immediately.
        </p>
      </div>
      <div className="space-y-1">
        {MODULE_LIST.map((mod) => {
          const isOn = activeModules.has(mod.name);
          const isToggling = toggling === mod.name;
          return (
            <div
              key={mod.name}
              className="flex items-center justify-between gap-4 py-3 border-b border-surface-border/50 last:border-0"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-cream font-medium">{mod.name}</p>
                  {mod.comingSoon && (
                    <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-2 py-0.5 uppercase">
                      Coming soon
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-cream-muted/70 mt-0.5">{mod.desc}</p>
              </div>
              <button
                onClick={() => !mod.comingSoon && handleToggle(mod.name)}
                disabled={!!mod.comingSoon || isToggling}
                className={`w-10 h-5 rounded-full relative transition-colors flex-shrink-0 ${
                  mod.comingSoon
                    ? "bg-surface-hover border border-surface-border opacity-40 cursor-not-allowed"
                    : isOn
                    ? "bg-green"
                    : "bg-surface-hover border border-surface-border"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                    isOn ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Section: Team management ──────────────────────────────────────────────────

function TeamsSection() {
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(TEAM_COLOR_PRESETS[0]);
  const [creating, setCreating] = useState(false);

  function createTeam() {
    if (!newName.trim()) return;
    setTeams((prev) => [
      ...prev,
      { id: Date.now().toString(), name: newName.trim(), members: 0, color: newColor },
    ]);
    setNewName("");
    setNewColor(TEAM_COLOR_PRESETS[0]);
    setCreating(false);
  }

  function deleteTeam(id: string) {
    setTeams((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Team management</h2>
        <p className="text-sm text-cream-muted">
          Create and manage teams. Assign employees to teams from the Employees page.
        </p>
      </div>

      <div className="space-y-2">
        {teams.map((team) => (
          <div
            key={team.id}
            className="flex items-center justify-between bg-surface border border-surface-border rounded-xl px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: team.color }}
              />
              <span className="font-medium text-cream text-sm">{team.name}</span>
              <span className="text-xs text-cream-muted">
                {team.members} {team.members === 1 ? "member" : "members"}
              </span>
            </div>
            <button
              onClick={() => deleteTeam(team.id)}
              className="text-cream-muted/50 hover:text-coral transition-colors"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      {creating ? (
        <div className="bg-surface border border-surface-border rounded-xl p-4 space-y-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Team name"
            className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            autoFocus
          />
          <div>
            <p className="text-xs text-cream-muted mb-2">Colour</p>
            <div className="flex gap-2">
              {TEAM_COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  className={`w-6 h-6 rounded-full transition-transform ${
                    newColor === c ? "scale-125 ring-2 ring-white/30" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={createTeam}
              className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Create
            </button>
            <button
              onClick={() => setCreating(false)}
              className="px-4 py-2 text-sm text-cream-muted border border-surface-border rounded-lg hover:bg-surface-hover transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 text-sm text-cream-muted hover:text-cream border border-surface-border hover:border-coral/40 rounded-xl px-4 py-2.5 transition-colors"
        >
          <Plus size={15} />
          Create team
        </button>
      )}
    </div>
  );
}

// ─── Section: Integrations ────────────────────────────────────────────────────

interface Integration {
  name: string;
  desc: string;
  bg: string;
  letter: string;
  status: "coming-soon" | "connect";
}

const INTEGRATIONS: Integration[] = [
  { name: "Slack", desc: "Post shoutouts and updates to your team channels", bg: "#4A154B", letter: "S", status: "connect" },
  { name: "Microsoft Teams", desc: "Post recognition and announcements to Teams", bg: "#6264A7", letter: "T", status: "connect" },
  { name: "Xero", desc: "Sync payroll data with your accounting software", bg: "#13B5EA", letter: "X", status: "coming-soon" },
  { name: "QuickBooks", desc: "Accounting integration for payroll reconciliation", bg: "#2CA01C", letter: "Q", status: "coming-soon" },
];

function IntegrationsSection() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Integrations</h2>
        <p className="text-sm text-cream-muted">Connect Paply with your existing tools.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {INTEGRATIONS.map((intg) => (
          <div
            key={intg.name}
            className="bg-surface border border-surface-border rounded-xl p-4 flex items-center gap-4"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-white text-sm"
              style={{ backgroundColor: intg.bg }}
            >
              {intg.letter}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-cream text-sm">{intg.name}</p>
              <p className="text-xs text-cream-muted leading-snug">{intg.desc}</p>
            </div>
            {intg.status === "coming-soon" ? (
              <Badge variant="muted">Soon</Badge>
            ) : (
              <button className="border border-surface-border text-cream-muted hover:text-cream hover:border-coral/40 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap">
                Connect
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Section: Notifications ───────────────────────────────────────────────────

interface NotifItem {
  id: string;
  label: string;
  defaultOn: boolean;
}

const NOTIFICATION_ITEMS: NotifItem[] = [
  { id: "employee_added", label: "New employee added", defaultOn: true },
  { id: "payroll_run", label: "Payroll run completed", defaultOn: true },
  { id: "happiness_responses", label: "Happiness survey responses", defaultOn: true },
  { id: "ewa_requests", label: "EWA withdrawal requests", defaultOn: false },
  { id: "benefits_activations", label: "Benefits activation requests", defaultOn: true },
  { id: "team_updates", label: "Team updates", defaultOn: false },
];

function NotificationsSection() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NOTIFICATION_ITEMS.map((n) => [n.id, n.defaultOn]))
  );
  const [saved, setSaved] = useState(false);

  function toggle(id: string) {
    setPrefs((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Notifications</h2>
        <p className="text-sm text-cream-muted">
          Choose which events send email notifications to your account.
        </p>
      </div>
      <div className="space-y-3">
        {NOTIFICATION_ITEMS.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between bg-surface border border-surface-border rounded-xl px-4 py-3.5"
          >
            <span className="text-sm text-cream">{item.label}</span>
            <Toggle enabled={prefs[item.id] ?? false} onChange={() => toggle(item.id)} />
          </div>
        ))}
      </div>
      <button
        onClick={handleSave}
        className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
      >
        {saved ? "Saved!" : "Save preferences"}
      </button>
    </div>
  );
}

// ─── Section: Billing ─────────────────────────────────────────────────────────

function BillingSection({ planTier }: { planTier: string }) {
  const plan = planTier as keyof typeof PLAN_LABELS;
  const planInfo = PLAN_LABELS[plan] ?? PLAN_LABELS.starter;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Billing &amp; plan</h2>
        <p className="text-sm text-cream-muted">
          Current plan:{" "}
          <strong className="text-cream">{planInfo.label}</strong> — {planInfo.price}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(["starter", "growth", "scale", "enterprise"] as const).map((tier) => {
          const info = PLAN_LABELS[tier];
          const isCurrent = plan === tier;
          return (
            <div
              key={tier}
              className={`border rounded-xl p-4 ${
                isCurrent
                  ? "border-coral bg-coral-dim"
                  : "border-surface-border bg-surface-hover"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <p className="font-semibold text-cream text-sm">{info.label}</p>
                {isCurrent && <Badge variant="coral">Current</Badge>}
              </div>
              <p className="text-xs text-cream-muted">{info.price}</p>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <a
          href="/api/stripe/portal"
          className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity inline-block"
        >
          Manage billing
        </a>
        <p className="text-xs text-cream-muted">
          Update your card, change plan, or cancel via Stripe.
        </p>
      </div>
    </div>
  );
}

// ─── Section: Danger zone ─────────────────────────────────────────────────────

function DangerSection() {
  const [confirming, setConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-cream mb-1">Danger zone</h2>
        <p className="text-sm text-cream-muted">Irreversible and destructive actions.</p>
      </div>

      <div className="bg-red-950/20 border border-red-500/20 rounded-xl p-5 space-y-4">
        <div>
          <p className="font-semibold text-red-400 text-sm mb-1">Delete account</p>
          <p className="text-sm text-cream-muted">
            This will permanently delete your organisation, all employee data, and billing
            history. This cannot be undone.
          </p>
        </div>

        {confirming ? (
          <div className="space-y-3">
            <p className="text-xs text-cream-muted">
              Type <strong className="text-cream font-mono">DELETE</strong> to confirm.
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-red-500/50 font-mono placeholder:text-cream-muted/50"
            />
            <div className="flex gap-3">
              <button
                disabled={confirmText !== "DELETE"}
                className="bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-40"
              >
                Confirm deletion
              </button>
              <button
                onClick={() => { setConfirming(false); setConfirmText(""); }}
                className="px-5 py-2.5 border border-surface-border text-cream-muted rounded-lg text-sm hover:bg-surface-hover transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            Delete account
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SettingsClient({
  orgName,
  companiesHouseNumber,
  payeReference,
  hmrcVerified,
  userEmail,
  userId,
  planTier,
}: Props) {
  const [active, setActive] = useState<SectionKey>("organisation");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-cream">Settings</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Manage your organisation, billing, and preferences.
        </p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar nav */}
        <nav className="w-44 flex-shrink-0 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => setActive(item.key)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                active === item.key
                  ? "bg-surface-hover text-cream font-medium"
                  : "text-cream-muted hover:text-cream hover:bg-surface-hover/50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <Card>
            {active === "organisation" && (
              <OrganisationSection
                orgName={orgName}
                companiesHouseNumber={companiesHouseNumber}
                payeReference={payeReference}
                hmrcVerified={hmrcVerified}
              />
            )}
            {active === "branding" && <BrandingSection />}
            {active === "payroll" && <PayrollSection />}
            {active === "modules" && <ModulesSection />}
            {active === "teams" && <TeamsSection />}
            {active === "integrations" && <IntegrationsSection />}
            {active === "notifications" && <NotificationsSection />}
            {active === "billing" && <BillingSection planTier={planTier} />}
            {active === "danger" && <DangerSection />}
          </Card>

          {/* Account info (always visible) */}
          {active !== "danger" && (
            <div className="mt-4 flex items-center justify-between px-1">
              <span className="text-xs text-cream-muted">
                Signed in as <span className="text-cream">{userEmail}</span>
              </span>
              <span className="text-xs text-cream-muted/50 font-mono">{userId}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
