import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const leadId = request.nextUrl.searchParams.get("leadId");
  if (!leadId) return NextResponse.json({ tracking: [] });

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("email_tracking")
    .select("id, subject, to_email, status, opened_at, opened_count, clicked_at, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  return NextResponse.json({ tracking: data ?? [] });
}

// Also: get aggregate stats across all emails
export async function POST(_request: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const supabase = createAdminClient();
    const { data: all } = await supabase
      .from("email_tracking")
      .select("status, opened_count");

    const total = all?.length ?? 0;
    const opened = all?.filter((e) => (e.opened_count as number) > 0).length ?? 0;
    const clicked = all?.filter((e) => e.status === "clicked").length ?? 0;

    return NextResponse.json({
      total_sent: total,
      total_opened: opened,
      total_clicked: clicked,
      open_rate: total > 0 ? Math.round((opened / total) * 100) : 0,
      click_rate: total > 0 ? Math.round((clicked / total) * 100) : 0,
    });
  } catch {
    return NextResponse.json({ total_sent: 0, total_opened: 0, total_clicked: 0, open_rate: 0, click_rate: 0 });
  }
}
