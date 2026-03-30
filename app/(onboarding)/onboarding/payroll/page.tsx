"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

export default function OnboardingPayrollPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    paye_reference: "",
    pay_frequency: "monthly",
    pay_day: "28",
    pension_provider: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/onboarding/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      router.push("/onboarding/employees");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingShell
      currentStep="payroll"
      title="Set up payroll"
      description="Connect your PAYE scheme and configure how you pay your team."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="PAYE reference"
          placeholder="123/AB12345"
          hint="Found on your HMRC welcome letter or PAYE registration."
          required
          value={form.paye_reference}
          onChange={(e) => setForm({ ...form, paye_reference: e.target.value })}
        />
        <Select
          label="Pay frequency"
          value={form.pay_frequency}
          onChange={(e) => setForm({ ...form, pay_frequency: e.target.value })}
          options={[
            { value: "weekly", label: "Weekly" },
            { value: "fortnightly", label: "Fortnightly" },
            { value: "monthly", label: "Monthly" },
          ]}
        />
        <Input
          label="Pay day"
          type="number"
          min="1"
          max="31"
          placeholder="28"
          hint="Day of the month (or week number for weekly pay). E.g. 28 for the 28th."
          required
          value={form.pay_day}
          onChange={(e) => setForm({ ...form, pay_day: e.target.value })}
        />
        <Input
          label="Pension provider (optional)"
          placeholder="Nest, Peoples Pension, Smart Pension…"
          value={form.pension_provider}
          onChange={(e) =>
            setForm({ ...form, pension_provider: e.target.value })
          }
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="pt-1 bg-surface-hover border border-surface-border rounded-lg p-3 text-xs text-cream-muted">
          <strong className="text-cream">What happens next:</strong> We register your employer
          scheme with Payrun.io, our HMRC-accredited payroll engine. Your RTI
          submissions will be automatic from your first pay run.
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
          Register employer &amp; continue
        </Button>
      </form>
    </OnboardingShell>
  );
}
