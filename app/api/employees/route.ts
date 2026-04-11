import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { PLAN_SEAT_LIMITS } from "@/types";
import type { PlanTier } from "@/types";
import { isSalarySacrificeEligible } from "@/lib/utils";
import { inviteEmployee } from "@/lib/inviteEmployee";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation found." }, { status: 400 });

    const service = createServiceClient();

    // Fetch org plan tier + current employee count
    const [orgRes, countRes] = await Promise.all([
      service.from("organisations").select("plan_tier").eq("id", orgId).single(),
      service.from("employees").select("id", { count: "exact", head: true })
        .eq("organisation_id", orgId).neq("status", "inactive"),
    ]);

    const planTier = (orgRes.data?.plan_tier ?? "starter") as PlanTier;
    const currentCount = countRes.count ?? 0;
    const limit = PLAN_SEAT_LIMITS[planTier];

    const body = await request.json();
    const employees: Record<string, string>[] = Array.isArray(body.employees)
      ? body.employees
      : [body];

    if (currentCount + employees.length > limit) {
      return NextResponse.json({
        error: `Seat limit reached. Your ${planTier} plan allows ${limit} employees. You have ${currentCount} active.`,
        limitReached: true,
        currentCount,
        limit,
        planTier,
      }, { status: 422 });
    }

    const records = employees.map((emp) => {
      const salary = Number(emp.gross_salary);
      return {
        organisation_id: orgId,
        first_name: String(emp.first_name).trim(),
        last_name: String(emp.last_name).trim(),
        email: String(emp.email).trim().toLowerCase(),
        job_title: emp.job_title?.trim() || null,
        department: emp.department?.trim() || null,
        start_date: emp.start_date,
        gross_salary: salary,
        employment_type: emp.employment_type || "full_time",
        ni_number: emp.ni_number?.trim().toUpperCase() || null,
        pension_eligible: salary >= 10000,
        salary_sacrifice_eligible: isSalarySacrificeEligible(salary),
      };
    });

    const { data: inserted, error: insertError } = await service
      .from("employees")
      .insert(records)
      .select("id");

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    const insertedIds = inserted?.map((r) => r.id as string) ?? [];

    // Auto-invite every newly-inserted employee. Non-blocking in spirit — we
    // await so the response reflects real status, but individual failures
    // don't abort the whole batch.
    const inviteResults = await Promise.allSettled(
      insertedIds.map((id) => inviteEmployee(id))
    );
    const invitesSent = inviteResults.filter(
      (r) => r.status === "fulfilled" && r.value.ok && r.value.emailSent
    ).length;

    return NextResponse.json({
      success: true,
      ids: insertedIds,
      invitesSent,
      invitesAttempted: insertedIds.length,
    });
  } catch (err) {
    console.error("Employee create error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) {
      return NextResponse.json({ error: "No organisation." }, { status: 400 });
    }

    const { data: employees, error } = await supabase
      .from("employees")
      .select("*")
      .eq("organisation_id", orgId)
      .order("last_name");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ employees: employees ?? [] });
  } catch (err) {
    console.error("Employees fetch error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
