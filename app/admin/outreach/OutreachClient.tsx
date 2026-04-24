"use client";

import { useState } from "react";

interface Row {
  id: string;
  first_name: string;
  last_name: string;
  company: string;
  linkedin_url: string;
  industry: string;
  headcount: string;
  icp_score: number | null;
  message_sent: string;
  date_sent: string;
  status: string;
  follow_up_due: string | null;
  notes: string;
}

interface Stats {
  total: number;
  sent: number;
  connected: number;
  replied: number;
  secured: number;
  needsChase: number;
}

const STATUSES = ["Sent", "Connected", "Replied", "Visited page", "Spot secured", "Not interested"] as const;

const STATUS_COLORS: Record<string, string> = {
  Sent: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Connected: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Replied: "bg-coral-dim text-coral border-coral/30",
  "Visited page": "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "Spot secured": "bg-green-dim text-green border-green/20",
  "Not interested": "bg-surface-hover text-cream-muted border-surface-border",
};

export default function OutreachClient({ rows: initialRows, stats }: { rows: Row[]; stats: Stats }) {
  const [rows, setRows] = useState(initialRows);
  const [selected, setSelected] = useState<Row | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = rows.filter((r) => {
    if (filter !== "all" && r.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (r.first_name + r.last_name + r.company).toLowerCase().includes(q);
    }
    return true;
  });

  async function updateStatus(id: string, status: string) {
    setRows((prev) => prev.map((r) => r.id === id ? { ...r, status } : r));
    if (selected?.id === id) setSelected({ ...selected, status });
    await fetch("/api/admin/outreach", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  }

  async function updateNotes(id: string, notes: string) {
    await fetch("/api/admin/outreach", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, notes }),
    });
  }

  return (
    <div className="min-h-screen bg-background text-cream">
      <nav className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-surface-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-coral rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">P</span>
          </div>
          <span className="font-display font-bold text-sm">Paply</span>
          <span className="text-[10px] text-cream-muted ml-2 uppercase tracking-widest">LinkedIn Outreach</span>
        </div>
        <a href="/admin/customers?key=paply2026" className="text-xs text-cream-muted hover:text-cream">
          ← Admin
        </a>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          <Stat label="Total contacted" value={String(stats.total)} />
          <Stat label="Awaiting reply" value={String(stats.sent)} accent="yellow" />
          <Stat label="Connected" value={String(stats.connected)} accent="blue" />
          <Stat label="Replied" value={String(stats.replied)} accent="coral" />
          <Stat label="Spots secured" value={String(stats.secured)} accent="green" />
          <Stat label="Needs chase" value={String(stats.needsChase)} accent={stats.needsChase > 0 ? "coral" : undefined} />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="bg-surface border border-surface-border rounded-lg px-3 py-1.5 text-sm text-cream outline-none focus:border-coral/40 placeholder:text-cream-muted/50 w-48"
          />
          {["all", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                filter === s ? "bg-coral text-white" : "bg-surface text-cream-muted border border-surface-border hover:text-cream"
              }`}
            >
              {s === "all" ? `All (${rows.length})` : `${s} (${rows.filter((r) => r.status === s).length})`}
            </button>
          ))}
        </div>

        <div className="flex gap-6" style={{ height: "calc(100vh - 280px)" }}>
          {/* List */}
          <div className="w-96 flex-shrink-0 overflow-y-auto space-y-1">
            {filtered.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelected(r)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${
                  selected?.id === r.id ? "bg-surface border border-surface-border" : "hover:bg-surface"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-cream">{r.first_name} {r.last_name}</span>
                  {r.icp_score && (
                    <span className={`text-[9px] font-bold rounded-full px-1.5 py-0.5 ${
                      r.icp_score >= 8 ? "bg-green-dim text-green" : r.icp_score >= 6 ? "bg-yellow-500/10 text-yellow-400" : "bg-surface-hover text-cream-muted"
                    }`}>
                      {r.icp_score}/10
                    </span>
                  )}
                  <span className={`text-[9px] font-bold uppercase rounded-full border px-1.5 py-0.5 ml-auto ${STATUS_COLORS[r.status] ?? STATUS_COLORS.Sent}`}>
                    {r.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-cream-muted">
                  <span>{r.company}</span>
                  <span>· {r.industry}</span>
                  <span className="ml-auto">{r.date_sent}</span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-cream-muted text-center py-8">No results.</p>
            )}
          </div>

          {/* Detail */}
          <div className="flex-1 overflow-y-auto">
            {!selected ? (
              <div className="flex items-center justify-center h-full text-cream-muted text-sm">
                Select a prospect
              </div>
            ) : (
              <ProspectDetail
                prospect={selected}
                onUpdateStatus={(status) => updateStatus(selected.id, status)}
                onUpdateNotes={(notes) => { updateNotes(selected.id, notes); setSelected({ ...selected, notes }); }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  const color = accent === "coral" ? "text-coral" : accent === "green" ? "text-green" : accent === "yellow" ? "text-yellow-400" : accent === "blue" ? "text-blue-400" : "text-cream";
  return (
    <div className="bg-surface border border-surface-border rounded-xl p-3">
      <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-bold font-display ${color}`}>{value}</p>
    </div>
  );
}

function ProspectDetail({
  prospect,
  onUpdateStatus,
  onUpdateNotes,
}: {
  prospect: Row;
  onUpdateStatus: (status: string) => void;
  onUpdateNotes: (notes: string) => void;
}) {
  const [notes, setNotes] = useState(prospect.notes);
  const [saveTimer, setSaveTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  function handleNotesChange(value: string) {
    setNotes(value);
    if (saveTimer) clearTimeout(saveTimer);
    setSaveTimer(setTimeout(() => onUpdateNotes(value), 1500));
  }

  return (
    <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-xl font-bold text-cream">{prospect.first_name} {prospect.last_name}</h2>
          {prospect.icp_score && (
            <span className={`text-xs font-bold rounded-full px-2 py-0.5 ${
              prospect.icp_score >= 8 ? "bg-green-dim text-green border border-green/20" : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
            }`}>
              ICP {prospect.icp_score}/10
            </span>
          )}
        </div>
        <p className="text-sm text-cream-muted">{prospect.company} · {prospect.industry} · {prospect.headcount} employees</p>
        {prospect.linkedin_url && (
          <a href={prospect.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-xs text-coral hover:underline mt-1 inline-block">
            LinkedIn profile →
          </a>
        )}
      </div>

      {/* Pipeline stage */}
      <div>
        <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest mb-2">Pipeline stage</p>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => onUpdateStatus(s)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                prospect.status === s
                  ? STATUS_COLORS[s]
                  : "text-cream-muted bg-surface-hover border-surface-border hover:text-cream"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-background rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Date sent</p>
          <p className="text-xs text-cream">{prospect.date_sent || "—"}</p>
        </div>
        <div className="bg-background rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Follow-up due</p>
          <p className="text-xs text-cream">{prospect.follow_up_due || "—"}</p>
        </div>
        <div className="bg-background rounded-xl p-3">
          <p className="text-[10px] text-cream-muted uppercase tracking-wider mb-1">Industry</p>
          <p className="text-xs text-cream">{prospect.industry || "—"}</p>
        </div>
      </div>

      {/* Message sent */}
      {prospect.message_sent && (
        <div>
          <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest mb-2">Message sent</p>
          <div className="bg-background rounded-xl p-4 text-xs text-cream-muted leading-relaxed">
            {prospect.message_sent}
          </div>
        </div>
      )}

      {/* Notes */}
      <div>
        <p className="text-xs font-semibold text-cream-muted uppercase tracking-widest mb-2">Notes</p>
        <textarea
          value={notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          rows={4}
          placeholder="Log replies, next steps, context…"
          className="w-full bg-background border border-surface-border rounded-xl px-4 py-3 text-sm text-cream resize-y outline-none focus:border-coral/40 placeholder:text-cream-muted/50 leading-relaxed"
        />
      </div>
    </div>
  );
}
