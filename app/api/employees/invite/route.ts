import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { inviteEmployee } from "@/lib/inviteEmployee";

// POST /api/employees/invite
// Body: { employeeId } — invites (or re-invites) an employee, scoped to the
// caller's organisation. Generates a Supabase magic link and emails it via
// Resend.
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const callerOrgId: string | undefined = user.app_metadata?.organisation_id;
    if (!callerOrgId) {
      return NextResponse.json({ error: "No organisation found." }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const employeeId: string | undefined = body.employeeId ?? body.employee_id;
    if (!employeeId) {
      return NextResponse.json({ error: "employeeId required." }, { status: 400 });
    }

    // Verify the employee belongs to the caller's org before inviting.
    const service = createServiceClient();
    const { data: emp } = await service
      .from("employees")
      .select("id, organisation_id")
      .eq("id", employeeId)
      .eq("organisation_id", callerOrgId)
      .maybeSingle();

    if (!emp) {
      return NextResponse.json({ error: "Employee not found." }, { status: 404 });
    }

    const result = await inviteEmployee(employeeId);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      inviteUrl: result.inviteUrl,
      emailSent: result.emailSent,
    });
  } catch (err) {
    console.error("[api/employees/invite] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
