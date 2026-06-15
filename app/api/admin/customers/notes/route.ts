import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const orgId = request.nextUrl.searchParams.get("orgId");
  if (!orgId) return NextResponse.json({ notes: [] });

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("admin_notes")
    .select("id, note, created_at")
    .eq("organisation_id", orgId)
    .order("created_at", { ascending: false });

  return NextResponse.json({ notes: data ?? [] });
}
