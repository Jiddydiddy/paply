"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MetricCard from "@/components/dashboard/MetricCard";
import CostTrendChart from "@/components/dashboard/CostTrendChart";
import SalaryBenchmarking from "@/components/dashboard/SalaryBenchmarking";
import SendUpdateModal from "@/components/dashboard/SendUpdateModal";
import SetupGuideBanner from "@/components/dashboard/SetupGuideBanner";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Megaphone } from "lucide-react";
import type { CostSnapshot } from "@/types";

// ── Types ────────────────────────────────────────────────────────────────────

type MetricWidgetId =
  | "people_cost"
  | "headcount"
  | "next_payroll"
  | "benefits_active"
  | "happiness_score"
  | "ewa_usage";

type SectionId =
  | "cost_trend"
  | "salary_benchmarking"
  | "quick_actions";

interface LayoutState {
  metrics: MetricWidgetId[];
  sections: SectionId[];
}

interface DeptData {
  department: string;
  avg_salary: number;
  headcount: number;
}

export interface DashboardClientProps {
  totalMonthlyCost: number;
  headcount: number;
  nextPayrollDate: string;
  activeModuleCount: number;
  orgName: string;
  orgId: string;
  isPayrunConfigured: boolean;
  snapshots: CostSnapshot[];
  departments: DeptData[];
  hasCompanyDetails: boolean;
  hasSentUpdate: boolean;
}

// ── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "paply_dashboard_layout";

const DEFAULT_LAYOUT: LayoutState = {
  metrics: ["people_cost", "headcount", "next_payroll", "benefits_active"],
  sections: ["cost_trend", "salary_benchmarking", "quick_actions"],
};

interface MetricWidgetMeta {
  id: MetricWidgetId;
  label: string;
  description: string;
}

interface SectionMeta {
  id: SectionId;
  label: string;
  description: string;
}

const ALL_METRIC_WIDGETS: MetricWidgetMeta[] = [
  { id: "people_cost", label: "People Cost", description: "Monthly salary + NI + pension" },
  { id: "headcount", label: "Headcount", description: "Active employee count" },
  { id: "next_payroll", label: "Next Payroll", description: "Upcoming payroll date" },
  { id: "benefits_active", label: "Modules Active", description: "Activated product modules" },
  { id: "happiness_score", label: "Happiness Score", description: "Latest pulse survey result" },
  { id: "ewa_usage", label: "EWA Usage", description: "Earned wage access this month" },
];

const ALL_SECTIONS: SectionMeta[] = [
  { id: "cost_trend", label: "Cost Trend Chart", description: "People cost over time" },
  { id: "salary_benchmarking", label: "Salary Benchmarking", description: "vs UK market median" },
  { id: "quick_actions", label: "Quick Actions", description: "Shortcut action cards" },
];

// ── Main component ───────────────────────────────────────────────────────────

export default function DashboardClient({
  totalMonthlyCost,
  headcount,
  nextPayrollDate,
  activeModuleCount,
  orgName,
  orgId,
  isPayrunConfigured,
  snapshots,
  departments,
  hasCompanyDetails,
  hasSentUpdate,
}: DashboardClientProps) {
  const [layout, setLayout] = useState<LayoutState>(DEFAULT_LAYOUT);
  const [editMode, setEditMode] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [dragging, setDragging] = useState<MetricWidgetId | null>(null);
  const [dragOver, setDragOver] = useState<MetricWidgetId | null>(null);
  const [saved, setSaved] = useState(false);
  const [showSendUpdate, setShowSendUpdate] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LayoutState;
        if (parsed.metrics && parsed.sections) setLayout(parsed);
      }
    } catch {}
  }, []);

  const saveLayout = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setEditMode(false);
    setShowLibrary(false);
  };

  const cancelEdit = () => {
    setEditMode(false);
    setShowLibrary(false);
    // Reload from localStorage
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLayout(JSON.parse(raw) as LayoutState);
      else setLayout(DEFAULT_LAYOUT);
    } catch {
      setLayout(DEFAULT_LAYOUT);
    }
  };

  // ── Drag and drop ──────────────────────────────────────────────────────────

  const handleDragStart = (id: MetricWidgetId) => setDragging(id);
  const handleDragOver = (e: React.DragEvent, id: MetricWidgetId) => {
    e.preventDefault();
    if (id !== dragging) setDragOver(id);
  };
  const handleDrop = (targetId: MetricWidgetId) => {
    if (!dragging || dragging === targetId) {
      setDragging(null);
      setDragOver(null);
      return;
    }
    setLayout((prev) => {
      const next = [...prev.metrics];
      const fromIdx = next.indexOf(dragging);
      const toIdx = next.indexOf(targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      next.splice(fromIdx, 1);
      next.splice(toIdx, 0, dragging);
      return { ...prev, metrics: next };
    });
    setDragging(null);
    setDragOver(null);
  };
  const handleDragEnd = () => {
    setDragging(null);
    setDragOver(null);
  };

  // ── Widget toggle helpers ──────────────────────────────────────────────────

  const toggleMetric = (id: MetricWidgetId) => {
    setLayout((prev) => {
      if (prev.metrics.includes(id)) {
        return { ...prev, metrics: prev.metrics.filter((m) => m !== id) };
      }
      return { ...prev, metrics: [...prev.metrics, id] };
    });
  };

  const toggleSection = (id: SectionId) => {
    setLayout((prev) => {
      if (prev.sections.includes(id)) {
        return { ...prev, sections: prev.sections.filter((s) => s !== id) };
      }
      return { ...prev, sections: [...prev.sections, id] };
    });
  };

  // ── Metric card renderer ───────────────────────────────────────────────────

  const renderMetric = (id: MetricWidgetId) => {
    switch (id) {
      case "people_cost":
        return (
          <MetricCard
            label="People cost this month"
            value={formatCurrency(totalMonthlyCost)}
            subtext="Salary + NI + pension"
            accent="coral"
            icon={<svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-5 h-5"><path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" /></svg>}
          />
        );
      case "headcount":
        return (
          <MetricCard
            label="Headcount"
            value={String(headcount)}
            subtext={headcount === 1 ? "active employee" : "active employees"}
            icon={<svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>}
          />
        );
      case "next_payroll":
        return (
          <MetricCard
            label="Next payroll run"
            value={formatDate(new Date(nextPayrollDate))}
            subtext={isPayrunConfigured ? "Connected via Payrun.io" : "Configure payroll to activate"}
            icon={<svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>}
          />
        );
      case "benefits_active":
        return (
          <MetricCard
            label="Modules active"
            value={String(activeModuleCount)}
            subtext={activeModuleCount === 1 ? "module activated" : "modules activated"}
            accent="green"
            icon={<svg viewBox="0 0 20 20" fill="#00E27A" className="w-5 h-5"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>}
          />
        );
      case "happiness_score":
        return (
          <MetricCard
            label="Happiness score"
            value="—"
            subtext="No surveys sent yet"
            icon={<svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-.464 5.535a1 1 0 10-1.415-1.414 3 3 0 01-4.242 0 1 1 0 00-1.415 1.414 5 5 0 007.072 0z" clipRule="evenodd" /></svg>}
          />
        );
      case "ewa_usage":
        return (
          <MetricCard
            label="EWA drawn this month"
            value="£0"
            subtext="0 employees using EWA"
            icon={<svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" /></svg>}
          />
        );
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8">
      {showSendUpdate && (
        <SendUpdateModal
          orgId={orgId}
          onClose={() => setShowSendUpdate(false)}
          onSent={() => setShowSendUpdate(false)}
        />
      )}

      <SetupGuideBanner
        hasCompanyDetails={hasCompanyDetails}
        hasEmployees={headcount > 0}
        hasPayroll={isPayrunConfigured}
        hasSentUpdate={hasSentUpdate}
        orgId={orgId}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Dashboard</h1>
          <p className="text-sm text-cream-muted mt-0.5">
            {orgName} · {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {editMode ? (
            <>
              <button onClick={cancelEdit} className="text-sm text-cream-muted hover:text-cream transition-colors px-3 py-2">
                Cancel
              </button>
              <button
                onClick={() => setShowLibrary((s) => !s)}
                className="text-sm bg-surface-hover border border-surface-border text-cream px-4 py-2 rounded-lg hover:border-coral/30 transition-colors"
              >
                {showLibrary ? "Hide library" : "Widget library"}
              </button>
              <button
                onClick={saveLayout}
                className="text-sm bg-coral text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                {saved ? "Saved ✓" : "Save layout"}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditMode(true)}
                className="text-sm bg-surface-hover border border-surface-border text-cream-muted hover:text-cream px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                Edit dashboard
              </button>
              <button
                onClick={() => setShowSendUpdate(true)}
                className="text-sm bg-surface-hover border border-surface-border text-cream-muted hover:text-cream px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                <Megaphone className="w-4 h-4" />
                Send update
              </button>
              <Link href="/payroll/new">
                <button className="text-sm bg-coral text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity">
                  Run payroll
                </button>
              </Link>
            </>
          )}
        </div>
      </div>

      {editMode && (
        <div className="bg-coral-dim border border-coral/20 rounded-xl px-4 py-3 text-sm text-cream-muted flex items-center gap-2">
          <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-4 h-4 flex-shrink-0">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span><strong className="text-cream">Edit mode:</strong> Drag metric cards to reorder. Use Widget library to add or remove widgets. Click Save layout when done.</span>
        </div>
      )}

      {/* Metric widgets grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {layout.metrics.map((id) => (
          <div
            key={id}
            draggable={editMode}
            onDragStart={() => handleDragStart(id)}
            onDragOver={(e) => handleDragOver(e, id)}
            onDrop={() => handleDrop(id)}
            onDragEnd={handleDragEnd}
            className={`relative transition-all ${
              editMode ? "cursor-grab active:cursor-grabbing" : ""
            } ${dragging === id ? "opacity-40" : ""} ${
              dragOver === id && dragging !== id ? "ring-2 ring-coral/50 rounded-xl" : ""
            }`}
          >
            {editMode && (
              <button
                onClick={() => toggleMetric(id)}
                className="absolute -top-2 -right-2 z-10 w-5 h-5 bg-coral text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500 transition-colors shadow-lg"
                title="Remove widget"
              >
                ×
              </button>
            )}
            {editMode && (
              <div className="absolute top-2 left-2 z-10 opacity-40">
                <svg viewBox="0 0 20 20" fill="#F4F3EF" className="w-4 h-4">
                  <path d="M7 2a2 2 0 10.001 4.001A2 2 0 007 2zm0 6a2 2 0 10.001 4.001A2 2 0 007 6zm0 6a2 2 0 10.001 4.001A2 2 0 007 12zm6-8a2 2 0 10-.001-4.001A2 2 0 0013 4zm0 2a2 2 0 10.001 4.001A2 2 0 0013 6zm0 6a2 2 0 10.001 4.001A2 2 0 0013 12z" />
                </svg>
              </div>
            )}
            {renderMetric(id)}
          </div>
        ))}

        {editMode && layout.metrics.length < 8 && (
          <button
            onClick={() => setShowLibrary(true)}
            className="border-2 border-dashed border-surface-border rounded-xl flex flex-col items-center justify-center gap-2 py-8 text-cream-muted hover:border-coral/40 hover:text-cream transition-colors"
          >
            <span className="text-2xl">+</span>
            <span className="text-xs">Add widget</span>
          </button>
        )}
      </div>

      {/* Section widgets */}
      {layout.sections.includes("cost_trend") && (
        <div className="relative">
          {editMode && (
            <button
              onClick={() => toggleSection("cost_trend")}
              className="absolute -top-2 -right-2 z-10 w-5 h-5 bg-coral text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500 transition-colors shadow-lg"
            >
              ×
            </button>
          )}
          <CostTrendChart snapshots={snapshots} />
        </div>
      )}

      {layout.sections.includes("salary_benchmarking") && (
        <div className="relative">
          {editMode && (
            <button
              onClick={() => toggleSection("salary_benchmarking")}
              className="absolute -top-2 -right-2 z-10 w-5 h-5 bg-coral text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500 transition-colors shadow-lg"
            >
              ×
            </button>
          )}
          <SalaryBenchmarking departments={departments} />
        </div>
      )}

      {layout.sections.includes("quick_actions") && (
        <div className="relative">
          {editMode && (
            <button
              onClick={() => toggleSection("quick_actions")}
              className="absolute -top-2 -right-2 z-10 w-5 h-5 bg-coral text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500 transition-colors shadow-lg"
            >
              ×
            </button>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            <Link href="/payroll/new">
              <div className="bg-coral-dim border border-coral/20 rounded-xl p-5 hover:bg-coral/20 transition-colors cursor-pointer group">
                <div className="w-10 h-10 bg-coral/20 rounded-lg flex items-center justify-center mb-3 group-hover:bg-coral/30 transition-colors">
                  <svg viewBox="0 0 20 20" fill="#FF4D3D" className="w-5 h-5"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" /></svg>
                </div>
                <p className="text-sm font-semibold text-cream">Run payroll</p>
                <p className="text-xs text-cream-muted mt-1">Process pay with automatic RTI</p>
              </div>
            </Link>
            <Link href="/employees">
              <div className="bg-surface-hover border border-surface-border rounded-xl p-5 hover:bg-surface-border transition-colors cursor-pointer group">
                <div className="w-10 h-10 bg-surface-border rounded-lg flex items-center justify-center mb-3 group-hover:bg-surface-hover transition-colors">
                  <svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" /></svg>
                </div>
                <p className="text-sm font-semibold text-cream">Add employee</p>
                <p className="text-xs text-cream-muted mt-1">Onboard a new team member</p>
              </div>
            </Link>
            <Link href="/reports">
              <div className="bg-surface-hover border border-surface-border rounded-xl p-5 hover:bg-surface-border transition-colors cursor-pointer group">
                <div className="w-10 h-10 bg-surface-border rounded-lg flex items-center justify-center mb-3 group-hover:bg-surface-hover transition-colors">
                  <svg viewBox="0 0 20 20" fill="#9A9891" className="w-5 h-5"><path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm2 10a1 1 0 10-2 0v3a1 1 0 102 0v-3zm2-3a1 1 0 011 1v5a1 1 0 11-2 0v-5a1 1 0 011-1zm4-1a1 1 0 10-2 0v6a1 1 0 102 0V8z" clipRule="evenodd" /></svg>
                </div>
                <p className="text-sm font-semibold text-cream">View reports</p>
                <p className="text-xs text-cream-muted mt-1">Cost analytics and exports</p>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Widget library panel */}
      {editMode && showLibrary && (
        <div className="fixed inset-y-0 right-0 w-80 bg-surface border-l border-surface-border z-50 flex flex-col shadow-2xl">
          <div className="flex items-center justify-between px-5 h-16 border-b border-surface-border flex-shrink-0">
            <h2 className="font-semibold text-cream text-sm">Widget library</h2>
            <button onClick={() => setShowLibrary(false)} className="text-cream-muted hover:text-cream transition-colors">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <div>
              <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-3">Metric cards</p>
              <div className="space-y-2">
                {ALL_METRIC_WIDGETS.map((w) => {
                  const active = layout.metrics.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      onClick={() => toggleMetric(w.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${
                        active
                          ? "bg-coral-dim border-coral/30 text-cream"
                          : "bg-surface-hover border-surface-border text-cream-muted hover:border-coral/20 hover:text-cream"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium">{w.label}</p>
                        <p className="text-xs opacity-70 mt-0.5">{w.description}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded flex-shrink-0 ml-2 ${active ? "text-coral" : "text-cream-muted"}`}>
                        {active ? "Added" : "+ Add"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-3">Sections</p>
              <div className="space-y-2">
                {ALL_SECTIONS.map((s) => {
                  const active = layout.sections.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => toggleSection(s.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${
                        active
                          ? "bg-coral-dim border-coral/30 text-cream"
                          : "bg-surface-hover border-surface-border text-cream-muted hover:border-coral/20 hover:text-cream"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium">{s.label}</p>
                        <p className="text-xs opacity-70 mt-0.5">{s.description}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded flex-shrink-0 ml-2 ${active ? "text-coral" : "text-cream-muted"}`}>
                        {active ? "Added" : "+ Add"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-surface-border">
            <button
              onClick={saveLayout}
              className="w-full bg-coral text-white py-2.5 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity"
            >
              Save layout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
