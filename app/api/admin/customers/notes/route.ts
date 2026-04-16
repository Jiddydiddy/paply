import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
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
