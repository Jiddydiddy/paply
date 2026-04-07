import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { sendEmployeeInviteEmail } from "@/lib/resend";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation found." }, { status: 400 });

    const { employeeId } = await request.json();
    if (!employeeId) return NextResponse.json({ error: "employeeId required." }, { status: 400 });

    const service = createServiceClient();

    // Fetch employee + org name
    const [empRes, orgRes] = await Promise.all([
      service.from("employees")
        .select("id, first_name, last_name, email, invite_status, organisation_id")
        .eq("id", employeeId)
        .eq("organisation_id", orgId)
        .single(),
      service.from("organisations").select("name").eq("id", orgId).single(),
    ]);

    if (!empRes.data) return NextResponse.json({ error: "Employee not found." }, { status: 404 });
    if (empRes.data.invite_status === "active") {
      return NextResponse.json({ error: "Employee already has an active account." }, { status: 409 });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    // Invalidate any prior pending invite for this employee
    await service.from("employee_invites")
      .delete()
      .eq("employee_id", employeeId)
      .is("accepted_at", null);

    // Create new invite token
    await service.from("employee_invites").insert({
      employee_id: employeeId,
      organisation_id: orgId,
      token,
      expires_at: expiresAt,
    });

    // Mark employee as invited
    await service.from("employees")
      .update({ invite_status: "invited" })
      .eq("id", employeeId);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.paply.co.uk";
    const inviteUrl = `${appUrl}/invite/${token}`;
    const orgName = orgRes.data?.name ?? "Your employer";

    await sendEmployeeInviteEmail(
      empRes.data.email,
      empRes.data.first_name,
      orgName,
      inviteUrl
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Invite error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
