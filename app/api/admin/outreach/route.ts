import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET() {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("linkedin_outreach")
    .select("*")
    .order("created_at", { ascending: false });
  return NextResponse.json({ rows: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => ({}));
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("linkedin_outreach")
    .insert({
      first_name: body.first_name ?? null,
      last_name: body.last_name ?? null,
      company: body.company ?? null,
      linkedin_url: body.linkedin_url ?? null,
      industry: body.industry ?? null,
      headcount: body.headcount ?? null,
      icp_score: body.icp_score ?? null,
      message_sent: body.message_sent ?? null,
      date_sent: body.date_sent ?? new Date().toISOString().slice(0, 10),
      status: body.status ?? "Sent",
      follow_up_due: body.follow_up_due ?? null,
      notes: body.notes ?? null,
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, id: data?.id });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => ({}));
  const id = body.id as string | undefined;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const supabase = createAdminClient();
  const updates: Record<string, unknown> = {};
  for (const key of ["first_name", "last_name", "company", "linkedin_url", "industry", "headcount", "icp_score", "message_sent", "date_sent", "status", "follow_up_due", "notes"]) {
    if (body[key] !== undefined) updates[key] = body[key];
  }
  await supabase.from("linkedin_outreach").update(updates).eq("id", id);
  return NextResponse.json({ success: true });
}
