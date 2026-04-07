"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type State =
  | { phase: "loading" }
  | { phase: "invalid"; message: string }
  | { phase: "ready"; firstName: string; lastName: string; email: string; orgName: string }
  | { phase: "submitting" }
  | { phase: "done"; email: string };

export default function InviteAcceptPage() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<State>({ phase: "loading" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetch(`/api/invite/${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.valid) {
          setState({ phase: "invalid", message: data.error ?? "Invalid invite." });
        } else {
          setState({
            phase: "ready",
            firstName: data.employee.first_name,
            lastName: data.employee.last_name,
            email: data.employee.email,
            orgName: data.orgName,
          });
        }
      })
      .catch(() => setState({ phase: "invalid", message: "Failed to load invite. Please try again." }));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setFormError("Passwords do not match.");
      return;
    }

    setState({ phase: "submitting" });

    const res = await fetch(`/api/invite/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setState({
        phase: "ready",
        firstName: (state as { firstName: string }).firstName ?? "",
        lastName: (state as { lastName: string }).lastName ?? "",
        email: (state as { email: string }).email ?? "",
        orgName: (state as { orgName: string }).orgName ?? "",
      });
      setFormError(data.error ?? "Something went wrong.");
      return;
    }

    // Sign in with the newly created credentials
    const supabase = createClient();
    await supabase.auth.signInWithPassword({ email: data.email, password });

    setState({ phase: "done", email: data.email });
    // Small delay so the session cookie sets before redirect
    setTimeout(() => { window.location.href = "/portal"; }, 500);
  };

  // ── Shared shell ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-16">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">P</span>
        </div>
        <span className="text-cream font-bold text-lg">Paply</span>
      </Link>

      <div className="w-full max-w-md bg-surface border border-surface-border rounded-2xl p-8 shadow-xl">
        {state.phase === "loading" && (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-coral/30 border-t-coral rounded-full animate-spin mx-auto mb-4" />
            <p className="text-cream-muted text-sm">Checking your invite…</p>
          </div>
        )}

        {state.phase === "invalid" && (
          <div className="text-center py-4">
            <div className="text-4xl mb-4">⚠️</div>
            <h1 className="text-cream font-bold text-xl mb-2">Link not valid</h1>
            <p className="text-cream-muted text-sm leading-relaxed mb-6">{state.message}</p>
            <p className="text-cream-muted text-xs">Contact your employer or HR admin to request a new invite.</p>
          </div>
        )}

        {(state.phase === "ready" || state.phase === "submitting") && (
          <>
            <div className="mb-6">
              <p className="text-xs text-coral font-semibold uppercase tracking-wider mb-1">{state.orgName}</p>
              <h1 className="text-cream text-2xl font-bold mb-1">Hi {state.firstName}, welcome to Paply</h1>
              <p className="text-cream-muted text-sm leading-relaxed">
                Set a password to access your employee account — view payslips, manage benefits, and more.
              </p>
            </div>

            <div className="bg-surface-hover border border-surface-border rounded-xl px-4 py-3 mb-6 text-sm text-cream-muted">
              Signing in as <span className="text-cream font-medium">{state.email}</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-1.5">
                  Confirm password
                </label>
                <input
                  type="password"
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors"
                />
              </div>

              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={state.phase === "submitting"}
                className="w-full bg-coral text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {state.phase === "submitting" ? "Setting up your account…" : "Create my account →"}
              </button>
            </form>
          </>
        )}

        {state.phase === "done" && (
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-green-dim border border-green/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green text-xl">✓</span>
            </div>
            <h1 className="text-cream font-bold text-xl mb-2">You&apos;re in</h1>
            <p className="text-cream-muted text-sm">Taking you to your portal…</p>
          </div>
        )}
      </div>

      <p className="text-xs text-cream-muted/40 mt-6 text-center">
        By creating an account you agree to our{" "}
        <Link href="/privacy" className="underline hover:text-cream-muted/60">Privacy Policy</Link>
      </p>
    </div>
  );
}
