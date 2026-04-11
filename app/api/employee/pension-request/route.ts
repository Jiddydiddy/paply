import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// POST /api/employee/pension-request
// Body: { requested_employee_pct: number, notes?: string }
// Called by the employee from /employee/pay — creates a pending pension
// request that the admin approves in the approvals dashboard.
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const requestedPct = Number(body.requested_employee_pct);
    if (!requestedPct || requestedPct < 0 || requestedPct > 100) {
      return NextResponse.json(
        { error: "requested_employee_pct must be between 0 and 100." },
        { status: 400 }
      );
    }

    const service = createServiceClient();

    // Resolve the employee id from the auth user
    const employeeId =
      (user.app_metadata?.employee_id as string | undefined) ??
      (
        await service
          .from("employees")
          .select("id")
          .eq("organisation_id", orgId)
          .ilike("email", user.email ?? "")
          .maybeSingle()
      ).data?.id;

    if (!employeeId) {
      return NextResponse.json({ error: "Employee record not found." }, { status: 404 });
    }

    // Load current state so we snapshot what was "current" at request time.
    const { data: emp } = await service
      .from("employees")
      .select("employee_pension_pct, employer_pension_pct, gross_salary")
      .eq("id", employeeId)
      .single();

    const currentEmployeePct = (emp?.employee_pension_pct as number | null) ?? 0;
    const currentEmployerPct = (emp?.employer_pension_pct as number | null) ?? 0;
    const grossSalary = (emp?.gross_salary as number | null) ?? 0;

    // Rough NI saving estimate if approved as salary sacrifice: 13.8%
    // employer NI on the extra contribution above current.
    const extraPct = Math.max(0, requestedPct - currentEmployeePct);
    const monthlyNiSaving = (grossSalary * (extraPct / 100) * 0.138) / 12;

    const { data: inserted, error } = await service
      .from("pension_requests")
      .insert({
        organisation_id: orgId,
        employee_id: employeeId,
        current_employee_pct: currentEmployeePct,
        current_employer_pct: currentEmployerPct,
        requested_employee_pct: requestedPct,
        monthly_ni_saving_if_ss: Number(monthlyNiSaving.toFixed(2)),
        status: "pending",
        notes: (body.notes as string) ?? null,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: inserted?.id });
  } catch (err) {
    console.error("[api/employee/pension-request] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
