"use client";

import { useState } from "react";
import Link from "next/link";
import { X, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SetupGuideProps {
  hasCompanyDetails: boolean;
  hasEmployees: boolean;
  hasPayroll: boolean;
  hasSentUpdate: boolean;
  orgId: string;
}

export default function SetupGuideBanner({
  hasCompanyDetails,
  hasEmployees,
  hasPayroll,
  hasSentUpdate,
  orgId: _orgId,
}: SetupGuideProps) {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("paply_setup_dismissed") === "true";
  });
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const steps = [
    {
      label: "Add company details",
      done: hasCompanyDetails,
      href: "/settings",
      desc: "Add your Companies House number and PAYE reference to complete your profile.",
      cta: "Go to Settings",
    },
    {
      label: "Add your first employee",
      done: hasEmployees,
      href: "/employees",
      desc: "Import or manually add your team members to unlock payroll and reporting.",
      cta: "Add employees",
    },
    {
      label: "Configure payroll",
      done: hasPayroll,
      href: "/payroll",
      desc: "Connect Payrun.io to run payroll automatically with full HMRC compliance.",
      cta: "Set up payroll",
    },
    {
      label: "Send your first team update",
      done: hasSentUpdate,
      href: "#send-update",
      desc: "Use the 'Send update' button to post your first company announcement.",
      cta: "Send update",
    },
    {
      label: "Invite employees to their portal",
      done: false,
      href: "/employees",
      desc: "Share the employee portal link so your team can access pay, benefits and rewards.",
      cta: "Invite team",
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const progressPct = (completedCount / 5) * 100;
  const allComplete = completedCount === 5;

  if (allComplete || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem("paply_setup_dismissed", "true");
  };

  const handleStepClick = (i: number) => {
    setExpandedStep(expandedStep === i ? null : i);
  };

  return (
    <div className="bg-surface-hover border border-surface-border rounded-xl p-5 mb-6 relative">
      {/* Dismiss button */}
      <button
        onClick={handleDismiss}
        className="absolute top-3 right-3 text-cream-muted hover:text-cream transition-colors p-1 rounded-lg hover:bg-surface"
        aria-label="Dismiss setup guide"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Header */}
      <div className="flex items-center justify-between pr-8">
        <span className="font-semibold text-cream text-sm">🚀 Getting started</span>
        <span className="text-xs text-cream-muted">
          {completedCount} of 5 steps complete
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1.5 bg-surface rounded-full overflow-hidden">
        <div
          className="h-full bg-coral rounded-full transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Steps list */}
      <ul className="mt-4 space-y-1">
        {steps.map((step, i) => (
          <li key={i}>
            <button
              onClick={() => handleStepClick(i)}
              className="flex items-center gap-3 w-full text-left px-3 py-2 rounded-lg hover:bg-surface transition-colors"
            >
              {/* Completion indicator */}
              {step.done ? (
                <span className="w-5 h-5 bg-green rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-background text-xs font-bold leading-none">✓</span>
                </span>
              ) : (
                <span className="w-5 h-5 border-2 border-surface-border rounded-full flex-shrink-0" />
              )}

              {/* Label */}
              <span
                className={cn(
                  "text-sm font-medium flex-1",
                  step.done ? "text-cream-muted line-through" : "text-cream"
                )}
              >
                {step.label}
              </span>

              {/* Chevron */}
              {!step.done && (
                <ChevronRight
                  className={cn(
                    "w-4 h-4 text-cream-muted transition-transform duration-200",
                    expandedStep === i && "rotate-90"
                  )}
                />
              )}
            </button>

            {/* Expanded detail panel */}
            {expandedStep === i && !step.done && (
              <div className="bg-background rounded-lg p-3 ml-8 text-xs text-cream-muted leading-relaxed mb-1">
                <p>{step.desc}</p>
                <Link
                  href={step.href}
                  className="text-coral hover:underline mt-2 inline-block font-medium"
                >
                  {step.cta} →
                </Link>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
