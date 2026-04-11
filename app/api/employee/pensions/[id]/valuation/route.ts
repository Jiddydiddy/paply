import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// POST /api/employee/pensions/[id]/valuation
// Body: { value: number }
// Appends a new valuation snapshot and updates the parent pension's
// current_value + updated_at.
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const value = Number(body.value);
    if (!Number.isFinite(value) || value < 0) {
      return NextResponse.json({ error: "value must be a non-negative number." }, { status: 400 });
    }

    const service = createServiceClient();

    // Scope check — the pension must belong to this org
    const { data: pension } = await service
      .from("employee_pensions")
      .select("id, organisation_id, employee_id")
      .eq("id", params.id)
      .eq("organisation_id", orgId)
      .maybeSingle();

    if (!pension) {
      return NextResponse.json({ error: "Pension not found." }, { status: 404 });
    }

    await service.from("employee_pension_valuations").insert({
      pension_id: pension.id,
      value,
    });

    await service
      .from("employee_pensions")
      .update({ current_value: value, updated_at: new Date().toISOString() })
      .eq("id", pension.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/employee/pensions/valuation POST] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
