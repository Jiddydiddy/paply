import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const orgId = request.nextUrl.searchParams.get("orgId");
  if (!orgId) return NextResponse.json({ error: "orgId required" }, { status: 400 });

  const supabase = createAdminClient();

  const [changesRes, orgRes, empRes] = await Promise.all([
    supabase
      .from("payroll_changes")
      .select("id, change_type, effective_date, notes, created_at, employees(first_name, last_name)")
      .eq("organisation_id", orgId)
      .is("included_in_report_at", null)
      .order("effective_date", { ascending: false }),
    supabase
      .from("organisations")
      .select("name, payday, payroll_frequency, pension_provider")
      .eq("id", orgId)
      .single(),
    supabase
      .from("employees")
      .select("id, first_name, last_name, gross_salary, employee_pension_pct, employer_pension_pct, status")
      .eq("organisation_id", orgId)
      .order("last_name"),
  ]);

  const changes = (changesRes.data ?? []).map((c) => {
    const emp = (Array.isArray(c.employees) ? c.employees[0] : c.employees) as
      | { first_name: string; last_name: string }
      | null;
    return {
      id: c.id,
      change_type: c.change_type,
      effective_date: c.effective_date,
      notes: c.notes,
      employee_name: emp ? `${emp.first_name} ${emp.last_name}` : "—",
      created_at: c.created_at,
    };
  });

  const employees = (empRes.data ?? []).map((e) => ({
    id: e.id,
    name: `${e.first_name} ${e.last_name}`,
    gross_salary: Number(e.gross_salary ?? 0),
    employee_pension_pct: Number(e.employee_pension_pct ?? 0),
    employer_pension_pct: Number(e.employer_pension_pct ?? 0),
    status: (e.status as string) ?? "active",
  }));

  return NextResponse.json({
    org: orgRes.data ?? {},
    pending_changes: changes,
    employees,
  });
}
