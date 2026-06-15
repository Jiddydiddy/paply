import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const orgId = request.nextUrl.searchParams.get("orgId");
  if (!orgId) return NextResponse.json({ events: [] });

  const supabase = createAdminClient();

  const [employeesRes, pensionRes, ewaRes, changesRes] = await Promise.all([
    supabase.from("employees").select("first_name, last_name, created_at").eq("organisation_id", orgId).order("created_at", { ascending: false }).limit(10),
    supabase.from("pension_requests").select("id, status, created_at, employees(first_name, last_name)").eq("organisation_id", orgId).order("created_at", { ascending: false }).limit(10),
    supabase.from("ewa_requests").select("id, status, amount_requested, created_at, employees(first_name, last_name)").eq("organisation_id", orgId).order("created_at", { ascending: false }).limit(10),
    supabase.from("payroll_changes").select("change_type, notes, created_at").eq("organisation_id", orgId).order("created_at", { ascending: false }).limit(10),
  ]);

  const events: { type: string; detail: string; date: string }[] = [];

  for (const e of employeesRes.data ?? []) {
    events.push({ type: "employee_added", detail: `Employee added: ${e.first_name} ${e.last_name}`, date: e.created_at as string });
  }
  for (const r of pensionRes.data ?? []) {
    const emp = (Array.isArray(r.employees) ? r.employees[0] : r.employees) as { first_name: string; last_name: string } | null;
    events.push({ type: "pension_request", detail: `Pension request (${r.status}) — ${emp?.first_name ?? ""} ${emp?.last_name ?? ""}`, date: r.created_at as string });
  }
  for (const r of ewaRes.data ?? []) {
    const emp = (Array.isArray(r.employees) ? r.employees[0] : r.employees) as { first_name: string; last_name: string } | null;
    events.push({ type: "ewa_request", detail: `EWA £${r.amount_requested} (${r.status}) — ${emp?.first_name ?? ""} ${emp?.last_name ?? ""}`, date: r.created_at as string });
  }
  for (const c of changesRes.data ?? []) {
    events.push({ type: "payroll_change", detail: `Payroll: ${c.change_type} — ${(c.notes as string)?.slice(0, 80) ?? ""}`, date: c.created_at as string });
  }

  events.sort((a, b) => (b.date > a.date ? 1 : -1));

  return NextResponse.json({ events: events.slice(0, 30) });
}
