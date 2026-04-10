"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type BillablePlan = "starter" | "growth" | "scale";
type PlanChoice = BillablePlan | "enterprise";

const PLANS: {
  id: PlanChoice;
  name: string;
  price: string;
  seats: string;
  tagline: string;
}[] = [
  { id: "starter", name: "Starter", price: "£99", seats: "Up to 10 employees", tagline: "For small teams getting started." },
  { id: "growth", name: "Growth", price: "£199", seats: "Up to 50 employees", tagline: "For growing teams ready to scale." },
  { id: "scale", name: "Scale", price: "£399", seats: "Up to 250 employees", tagline: "For established teams with complex needs." },
  { id: "enterprise", name: "Enterprise", price: "Custom", seats: "250+ employees", tagline: "Tailored plans with dedicated support." },
];

function SignupInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("checkout") === "cancelled"
      ? "Checkout was cancelled. Pick a plan to try again."
      : ""
  );
  const [plan, setPlan] = useState<PlanChoice>("growth");
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (plan === "enterprise") {
      window.location.href =
        "mailto:sales@paply.co.uk?subject=Paply%20Enterprise%20enquiry";
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      // 1. Create account
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          plan,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      // 2. Sign in so the session cookie is set before Stripe redirect
      const supabase = createClient();
      await supabase.auth.signOut();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });

      if (signInError) {
        setError("Account created — please sign in at the login page.");
        router.push("/login");
        return;
      }

      // 3. Create Stripe Checkout Session and redirect
      const checkoutRes = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const checkoutData = await checkoutRes.json();

      if (!checkoutRes.ok || !checkoutData.url) {
        setError(
          checkoutData.error ??
            "Account created, but we couldn't start checkout. Try again from your dashboard."
        );
        return;
      }

      window.location.href = checkoutData.url;
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const showAccountFields = plan !== "enterprise";

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-cream mb-1">Create your account</h2>
        <p className="text-cream-muted text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-coral hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-cream-muted mb-3">
          Choose your plan
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PLANS.map((p) => {
            const isActive = plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlan(p.id)}
                className={cn(
                  "text-left rounded-lg border p-3.5 transition-all",
                  isActive
                    ? "border-coral bg-coral-dim/30"
                    : "border-surface-border bg-surface hover:border-cream-muted/40"
                )}
              >
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-sm font-semibold text-cream">{p.name}</span>
                  <span className="text-sm font-mono text-cream">
                    {p.price}
                    {p.id !== "enterprise" && (
                      <span className="text-[10px] text-cream-muted font-normal">/mo</span>
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-cream-muted">{p.seats}</p>
                <p className="text-[11px] text-cream-muted/70 mt-1">{p.tagline}</p>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {showAccountFields && (
          <>
            <Input
              label="Work email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Input
              label="Confirm password"
              type="password"
              placeholder="Repeat your password"
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
            />
          </>
        )}

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          loading={loading}
          className="w-full mt-2"
        >
          {plan === "enterprise" ? "Contact sales" : "Continue to payment"}
        </Button>
      </form>

      <p className="text-xs text-cream-muted/60 mt-6 text-center">
        By creating an account you agree to our{" "}
        <a href="#" className="underline hover:text-cream-muted">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline hover:text-cream-muted">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupInner />
    </Suspense>
  );
}
