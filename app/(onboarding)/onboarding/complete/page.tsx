"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import Button from "@/components/ui/Button";

export default function OnboardingCompletePage() {
  const router = useRouter();
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    // Mark org as live
    fetch("/api/onboarding/complete", { method: "POST" })
      .then(() => setActivated(true))
      .catch(() => setActivated(true)); // Still show success
  }, []);

  return (
    <OnboardingShell
      currentStep="complete"
      title="You're all set"
      description="Your Paply account is live."
    >
      <div className="text-center space-y-6 py-4">
        <div className="w-16 h-16 bg-green-dim rounded-full flex items-center justify-center mx-auto">
          <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
            <path
              d="M5 13l4 4L19 7"
              stroke="#00E27A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-cream">Welcome to Paply</h2>
          <p className="text-cream-muted text-sm max-w-sm mx-auto">
            Your payroll is configured, your team is imported, and your
            dashboard is ready. Run your first payroll whenever you&apos;re ready.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-left">
          {[
            { icon: "💳", title: "Run payroll", desc: "Process your first pay run in minutes." },
            { icon: "📊", title: "View dashboard", desc: "See what your people cost in real time." },
            { icon: "⚖️", title: "Benchmark salaries", desc: "Compare against the UK market." },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-surface-hover border border-surface-border rounded-xl p-3"
            >
              <span className="text-xl">{item.icon}</span>
              <p className="text-sm font-medium text-cream mt-2">{item.title}</p>
              <p className="text-xs text-cream-muted mt-1">{item.desc}</p>
            </div>
          ))}
        </div>

        <Button
          size="lg"
          className="w-full"
          loading={!activated}
          onClick={() => router.push("/dashboard")}
        >
          Go to dashboard
        </Button>
      </div>
    </OnboardingShell>
  );
}
