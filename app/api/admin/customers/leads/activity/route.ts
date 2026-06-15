import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const leadId = request.nextUrl.searchParams.get("leadId");
  if (!leadId) return NextResponse.json({ activity: [] });

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("lead_activity")
    .select("id, type, detail, email_subject, email_to, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })
    .limit(50);

  return NextResponse.json({ activity: data ?? [] });
}
