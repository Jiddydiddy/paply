import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// POST /api/admin/payroll-report/confirm
// Marks every unfiled payroll_changes row for the caller's org as
// included_in_report_at = now(). Called when the employer clicks
// "Confirm payroll figures" on the report page.
export async function POST(_request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const service = createServiceClient();
    const { data, error } = await service
      .from("payroll_changes")
      .update({ included_in_report_at: new Date().toISOString() })
      .eq("organisation_id", orgId)
      .is("included_in_report_at", null)
      .select("id");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      marked: data?.length ?? 0,
    });
  } catch (err) {
    console.error("[api/admin/payroll-report/confirm] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
