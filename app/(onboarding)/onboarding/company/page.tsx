"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function OnboardingCompanyPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    companies_house_number: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/onboarding/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      router.push("/onboarding/payroll");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingShell
      currentStep="company"
      title="Tell us about your company"
      description="We need a few details to set up your employer profile."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Company name"
          placeholder="Acme Ltd"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Input
          label="Companies House number"
          placeholder="12345678"
          hint="8-digit number from your incorporation certificate."
          value={form.companies_house_number}
          onChange={(e) =>
            setForm({ ...form, companies_house_number: e.target.value })
          }
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
          Continue
        </Button>
      </form>
    </OnboardingShell>
  );
}
