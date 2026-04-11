import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// POST /api/employee/pensions
// Body: { provider_name, pension_type, account_reference?, current_value?, monthly_contribution?, start_date?, notes? }
// Creates a personal pension pot for the signed-in employee.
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
    const providerName = (body.provider_name as string | undefined)?.trim();
    if (!providerName) {
      return NextResponse.json({ error: "provider_name is required." }, { status: 400 });
    }
    const pensionType = (body.pension_type as string | undefined) ?? "personal";
    if (!["personal", "sipp", "stakeholder"].includes(pensionType)) {
      return NextResponse.json({ error: "Invalid pension_type." }, { status: 400 });
    }

    const service = createServiceClient();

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

    const currentValue =
      body.current_value !== undefined ? Number(body.current_value) : null;
    const { data: inserted, error } = await service
      .from("employee_pensions")
      .insert({
        employee_id: employeeId,
        organisation_id: orgId,
        provider_name: providerName,
        pension_type: pensionType,
        account_reference: (body.account_reference as string | undefined) ?? null,
        current_value: currentValue,
        monthly_contribution:
          body.monthly_contribution !== undefined
            ? Number(body.monthly_contribution)
            : 0,
        start_date: (body.start_date as string | undefined) ?? null,
        notes: (body.notes as string | undefined) ?? null,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // First valuation snapshot (optional)
    if (currentValue !== null && !isNaN(currentValue)) {
      await service.from("employee_pension_valuations").insert({
        pension_id: inserted?.id,
        value: currentValue,
      });
    }

    return NextResponse.json({ success: true, id: inserted?.id });
  } catch (err) {
    console.error("[api/employee/pensions POST] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
