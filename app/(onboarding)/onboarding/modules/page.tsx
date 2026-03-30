"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import Button from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Module } from "@/types";

const MODULE_ICONS: Record<string, string> = {
  Payroll: "💳",
  "Benefits Marketplace": "❤️",
  "Salary Sacrifice": "💸",
  Benchmarking: "📊",
  "Advanced Reporting": "📋",
  "Accountant Portal": "🤝",
};

export default function OnboardingModulesPage() {
  const router = useRouter();
  const [modules, setModules] = useState<(Module & { active: boolean })[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/onboarding/modules")
      .then((r) => r.json())
      .then((data) => {
        setModules(
          data.modules.map((m: Module) => ({
            ...m,
            active: m.name === "Payroll", // Payroll on by default
          }))
        );
        setFetching(false);
      })
      .catch(() => setFetching(false));
  }, []);

  const toggleModule = (id: string) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === id && m.name !== "Payroll" // Payroll is always on
          ? { ...m, active: !m.active }
          : m
      )
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const activeIds = modules.filter((m) => m.active).map((m) => m.id);

    try {
      const res = await fetch("/api/onboarding/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleIds: activeIds }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to save modules.");
        return;
      }

      router.push("/onboarding/complete");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingShell
      currentStep="modules"
      title="Activate modules"
      description="Choose which features to turn on. You can change this any time in Settings."
    >
      <div className="space-y-5">
        {fetching ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 bg-surface-hover rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {modules.map((mod) => {
              const isLocked =
                !mod.available_on.includes("starter") && mod.name !== "Payroll";
              return (
                <div
                  key={mod.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    mod.active
                      ? "bg-coral-dim border-coral/30"
                      : "bg-surface-hover border-surface-border"
                  } ${isLocked ? "opacity-50" : "cursor-pointer"}`}
                  onClick={() => !isLocked && toggleModule(mod.id)}
                >
                  <span className="text-xl w-8 text-center">
                    {MODULE_ICONS[mod.name] ?? "📦"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-cream">{mod.name}</p>
                      {mod.name === "Payroll" && (
                        <Badge variant="green">Included</Badge>
                      )}
                      {isLocked && (
                        <Badge variant="muted">Upgrade required</Badge>
                      )}
                    </div>
                    <p className="text-xs text-cream-muted mt-0.5 truncate">
                      {mod.description}
                    </p>
                  </div>
                  {/* Toggle */}
                  <div
                    className={`w-10 h-5 rounded-full transition-colors flex-shrink-0 relative ${
                      mod.active ? "bg-coral" : "bg-surface-border"
                    } ${isLocked ? "opacity-50" : ""}`}
                  >
                    <div
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm ${
                        mod.active ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button
          size="lg"
          loading={loading}
          className="w-full"
          onClick={handleSubmit}
        >
          Continue
        </Button>
      </div>
    </OnboardingShell>
  );
}
