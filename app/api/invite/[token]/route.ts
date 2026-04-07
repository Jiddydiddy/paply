import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

type Params = { params: { token: string } };

// GET — validate token, return employee + org info for the accept page
export async function GET(_req: NextRequest, { params }: Params) {
  const service = createServiceClient();

  const { data: invite } = await service
    .from("employee_invites")
    .select("id, employee_id, organisation_id, expires_at, accepted_at")
    .eq("token", params.token)
    .single();

  if (!invite) return NextResponse.json({ error: "Invalid invite link." }, { status: 404 });
  if (invite.accepted_at) return NextResponse.json({ error: "This invite has already been used." }, { status: 410 });
  if (new Date(invite.expires_at) < new Date()) {
    return NextResponse.json({ error: "This invite link has expired. Ask your employer to resend it." }, { status: 410 });
  }

  const [empRes, orgRes] = await Promise.all([
    service.from("employees")
      .select("first_name, last_name, email, job_title, department")
      .eq("id", invite.employee_id)
      .single(),
    service.from("organisations")
      .select("name")
      .eq("id", invite.organisation_id)
      .single(),
  ]);

  return NextResponse.json({
    valid: true,
    employee: empRes.data,
    orgName: orgRes.data?.name,
  });
}

// POST — accept invite: set password, create auth user, link employee record
export async function POST(req: NextRequest, { params }: Params) {
  const service = createServiceClient();
  const { password } = await req.json();

  if (!password || password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const { data: invite } = await service
    .from("employee_invites")
    .select("id, employee_id, organisation_id, expires_at, accepted_at")
    .eq("token", params.token)
    .single();

  if (!invite) return NextResponse.json({ error: "Invalid invite link." }, { status: 404 });
  if (invite.accepted_at) return NextResponse.json({ error: "This invite has already been used." }, { status: 410 });
  if (new Date(invite.expires_at) < new Date()) {
    return NextResponse.json({ error: "Invite expired." }, { status: 410 });
  }

  const { data: emp } = await service
    .from("employees")
    .select("email, first_name, last_name")
    .eq("id", invite.employee_id)
    .single();

  if (!emp) return NextResponse.json({ error: "Employee not found." }, { status: 404 });

  // Create auth user
  const { data: authData, error: authError } = await service.auth.admin.createUser({
    email: emp.email,
    password,
    email_confirm: true,
    app_metadata: {
      role: "employee",
      employee_id: invite.employee_id,
      organisation_id: invite.organisation_id,
    },
  });

  if (authError) {
    // If email already exists, update password instead
    if (authError.message.includes("already") || authError.message.includes("exists")) {
      return NextResponse.json({ error: "An account with this email already exists. Please log in instead." }, { status: 409 });
    }
    return NextResponse.json({ error: authError.message }, { status: 500 });
  }

  const authUserId = authData.user.id;

  // Link auth user to employee record, mark as active
  await service.from("employees").update({
    auth_user_id: authUserId,
    invite_status: "active",
  }).eq("id", invite.employee_id);

  // Mark invite accepted
  await service.from("employee_invites").update({
    accepted_at: new Date().toISOString(),
  }).eq("id", invite.id);

  return NextResponse.json({ success: true, email: emp.email });
}
