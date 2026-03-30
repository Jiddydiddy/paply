"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";

  const [loading, setLoading] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password, redirect }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Sign in failed.");
        setLoading(false);
        return;
      }

      // Session cookie is now set — hard navigate so server sees it
      const dest = res.headers.get("X-Redirect") ?? redirect;
      window.location.href = dest;
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!form.email) {
      setError("Please enter your email address first.");
      return;
    }
    setMagicLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: form.email,
      options: {
        emailRedirectTo: `${window.location.origin}${redirect}`,
      },
    });

    if (authError) {
      setError(authError.message);
    } else {
      setMagicSent(true);
    }
    setMagicLoading(false);
  };

  if (magicSent) {
    return (
      <div className="text-center space-y-4">
        <div className="w-12 h-12 bg-green-dim rounded-full flex items-center justify-center mx-auto">
          <svg viewBox="0 0 20 20" fill="#00E27A" className="w-6 h-6">
            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-cream">Check your inbox</h2>
        <p className="text-cream-muted text-sm">
          We sent a magic link to <strong className="text-cream">{form.email}</strong>.
          Click it to sign in instantly.
        </p>
        <button onClick={() => setMagicSent(false)} className="text-sm text-coral hover:underline">
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-cream mb-1">Sign in to Paply</h2>
        <p className="text-cream-muted text-sm">
          New to Paply?{" "}
          <Link href="/signup" className="text-coral hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      <form onSubmit={handlePasswordLogin} className="space-y-4">
        <Input
          label="Email"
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
          placeholder="Your password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-surface-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="px-3 text-xs text-cream-muted bg-background">or</span>
        </div>
      </div>

      <Button
        variant="secondary"
        size="lg"
        className="w-full"
        loading={magicLoading}
        onClick={handleMagicLink}
        type="button"
      >
        Send magic link
      </Button>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-cream-muted text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
