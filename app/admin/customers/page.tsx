import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import CustomersClient from "./CustomersClient";

const ADMIN_EMAILS = ["jack.dewhur@gmail.com", "jack@paply.co.uk", "jack@paply.io"];

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: { key?: string };
}) {
  if (searchParams.key !== "paply2026") redirect("/");

  const authClient = createClient();
  const { data: { user } } = await authClient.auth.getUser();
  if (!user || !user.email || !ADMIN_EMAILS.includes(user.email)) redirect("/");

  const supabase = createAdminClient();

  // Load all orgs with employee counts + module counts
  const { data: orgs } = await supabase
    .from("organisations")
    .select("id, name, plan_tier, created_at, onboarding_status, stripe_subscription_id, industry, region, payday, pension_provider")
    .order("created_at", { ascending: false });

  // Load employee counts per org
  const { data: empCounts } = await supabase
    .from("employees")
    .select("organisation_id");

  // Load module assignments
  const { data: orgModules } = await supabase
    .from("organisation_modules")
    .select("organisation_id, modules(name)");

  // Load all module names
  const { data: allModules } = await supabase
    .from("modules")
    .select("id, name")
    .order("name");

  // Load pending payroll changes count per org
  const { data: pendingPayroll } = await supabase
    .from("payroll_changes")
    .select("organisation_id")
    .is("included_in_report_at", null);

  const payrollAlertMap = new Map<string, number>();
  for (const p of pendingPayroll ?? []) {
    const oid = p.organisation_id as string;
    payrollAlertMap.set(oid, (payrollAlertMap.get(oid) ?? 0) + 1);
  }

  // Load recent auth users for login activity
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: authUsers } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });

  // Build org data
  const empCountMap = new Map<string, number>();
  for (const e of empCounts ?? []) {
    const oid = e.organisation_id as string;
    empCountMap.set(oid, (empCountMap.get(oid) ?? 0) + 1);
  }

  const moduleMap = new Map<string, string[]>();
  for (const om of orgModules ?? []) {
    const oid = om.organisation_id as string;
    const mod = (Array.isArray(om.modules) ? om.modules[0] : om.modules) as { name: string } | null;
    if (mod) {
      const arr = moduleMap.get(oid) ?? [];
      arr.push(mod.name);
      moduleMap.set(oid, arr);
    }
  }

  // Recent login by org
  const recentLoginOrgs = new Set<string>();
  for (const u of authUsers?.users ?? []) {
    if (u.last_sign_in_at && u.last_sign_in_at >= sevenDaysAgo) {
      const oid = u.app_metadata?.organisation_id as string | undefined;
      if (oid) recentLoginOrgs.add(oid);
    }
  }

  // Plan prices for MRR
  const planPrices: Record<string, number> = {
    starter: 99,
    growth: 199,
    scale: 399,
    enterprise: 0,
  };

  const customers = (orgs ?? []).map((o) => {
    const plan = (o.plan_tier as string) ?? "starter";
    const hasSub = !!(o.stripe_subscription_id as string | null);
    const status: "active" | "trial" | "churned" =
      hasSub ? "active" : (o.onboarding_status as string) === "live" ? "active" : "trial";

    return {
      id: o.id as string,
      name: (o.name as string) ?? "Unnamed",
      plan,
      employee_count: empCountMap.get(o.id as string) ?? 0,
      joined: (o.created_at as string) ?? "",
      status,
      active_recently: recentLoginOrgs.has(o.id as string),
      modules: moduleMap.get(o.id as string) ?? [],
      industry: (o.industry as string | null) ?? null,
      region: (o.region as string | null) ?? null,
      pending_payroll: payrollAlertMap.get(o.id as string) ?? 0,
      payday: (o.payday as number | null) ?? null,
    };
  });

  const totalCustomers = customers.length;
  const activeThisWeek = customers.filter((c) => c.active_recently).length;
  const trialCustomers = customers.filter((c) => c.status === "trial").length;
  const mrr = customers.reduce(
    (sum, c) => sum + (planPrices[c.plan] ?? 0),
    0
  );

  // Load leads
  const { data: leadsData } = await supabase
    .from("leads")
    .select("id, email, phone, company_name, headcount, role, industry, source, funnel_stage, pipeline_stage, deal_value, notes, last_contacted_at, converted_at, lost_reason, created_at, calendly_clicked_at, booking_confirmed_at")
    .order("created_at", { ascending: false })
    .limit(200);

  const leads = (leadsData ?? []).map((l) => ({
    id: l.id as string,
    email: (l.email as string) ?? "",
    phone: (l.phone as string | null) ?? null,
    company_name: (l.company_name as string | null) ?? null,
    headcount: (l.headcount as string | null) ?? null,
    role: (l.role as string | null) ?? null,
    industry: (l.industry as string | null) ?? null,
    source: (l.source as string | null) ?? null,
    funnel_stage: (l.funnel_stage as string | null) ?? "new",
    pipeline_stage: (l.pipeline_stage as string | null) ?? "new",
    deal_value: l.deal_value != null ? Number(l.deal_value) : null,
    notes: (l.notes as string | null) ?? null,
    last_contacted_at: (l.last_contacted_at as string | null) ?? null,
    converted_at: (l.converted_at as string | null) ?? null,
    lost_reason: (l.lost_reason as string | null) ?? null,
    created_at: (l.created_at as string) ?? "",
    calendly_clicked: !!(l.calendly_clicked_at as string | null),
    booking_confirmed: !!(l.booking_confirmed_at as string | null),
  }));

  return (
    <CustomersClient
      customers={customers}
      leads={leads}
      allModules={(allModules ?? []).map((m) => m.name as string)}
      stats={{ totalCustomers, activeThisWeek, trialCustomers, mrr, totalLeads: leads.length }}
    />
  );
}
