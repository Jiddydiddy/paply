import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Organisation } from "@/types";

const PLAN_LABELS = {
  starter: { label: "Starter", color: "default" as const, price: "Free" },
  growth: { label: "Growth", color: "blue" as const, price: "£49/mo" },
  scale: { label: "Scale", color: "coral" as const, price: "£149/mo" },
  enterprise: { label: "Enterprise", color: "green" as const, price: "Custom" },
};

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { data: org } = await supabase
    .from("organisations")
    .select("*")
    .eq("id", orgId)
    .single();

  const organisation = org as Organisation | null;
  const plan = organisation?.plan_tier ?? "starter";
  const planInfo = PLAN_LABELS[plan];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-cream">Settings</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Manage your organisation and billing.
        </p>
      </div>

      {/* Organisation */}
      <Card>
        <CardHeader>
          <CardTitle>Organisation</CardTitle>
        </CardHeader>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-cream-muted">Company name</span>
            <span className="text-cream font-medium">{organisation?.name ?? "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cream-muted">Companies House</span>
            <span className="text-cream">{organisation?.companies_house_number ?? "Not set"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cream-muted">PAYE reference</span>
            <span className="text-cream">{organisation?.paye_reference ?? "Not set"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cream-muted">HMRC verified</span>
            <Badge variant={organisation?.hmrc_verified ? "green" : "yellow"}>
              {organisation?.hmrc_verified ? "Verified" : "Pending"}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Billing */}
      <Card id="billing">
        <CardHeader>
          <CardTitle>Billing & plan</CardTitle>
          <Badge variant={planInfo.color}>{planInfo.label}</Badge>
        </CardHeader>
        <div className="space-y-4">
          <p className="text-sm text-cream-muted">
            Current plan: <strong className="text-cream">{planInfo.label}</strong> — {planInfo.price}
          </p>

          <div className="grid grid-cols-2 gap-3">
            {(["starter", "growth", "scale", "enterprise"] as const).map((tier) => {
              const info = PLAN_LABELS[tier];
              const isCurrent = plan === tier;
              return (
                <div
                  key={tier}
                  className={`border rounded-xl p-4 ${
                    isCurrent
                      ? "border-coral bg-coral-dim"
                      : "border-surface-border bg-surface-hover"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-cream text-sm">{info.label}</p>
                    {isCurrent && (
                      <Badge variant="coral">Current</Badge>
                    )}
                  </div>
                  <p className="text-xs text-cream-muted">{info.price}</p>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-cream-muted">
            To upgrade or change your plan, contact{" "}
            <a href="mailto:billing@paply.co.uk" className="text-coral hover:underline">
              billing@paply.co.uk
            </a>
          </p>
        </div>
      </Card>

      {/* Branding */}
      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
        </CardHeader>
        <div className="space-y-3 text-sm">
          <p className="text-cream-muted">Customise how Paply looks for your employees — logo, colours, and display name.</p>
          <Link href="/settings/branding">
            <button className="px-4 py-2 bg-coral text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
              Manage branding →
            </button>
          </Link>
        </div>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-cream-muted">Email</span>
            <span className="text-cream">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cream-muted">User ID</span>
            <span className="text-cream-muted font-mono text-xs">{user.id}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
