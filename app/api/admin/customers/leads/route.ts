import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json().catch(() => ({}));
    const id = body.id as string | undefined;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const supabase = createAdminClient();
    const updates: Record<string, unknown> = {};

    if (body.pipeline_stage !== undefined) updates.pipeline_stage = body.pipeline_stage;
    if (body.deal_value !== undefined) updates.deal_value = body.deal_value;
    if (body.notes !== undefined) updates.notes = body.notes;
    if (body.last_contacted_at !== undefined) updates.last_contacted_at = body.last_contacted_at;
    if (body.converted_at !== undefined) updates.converted_at = body.converted_at;
    if (body.lost_reason !== undefined) updates.lost_reason = body.lost_reason;
    if (body.funnel_stage !== undefined) updates.funnel_stage = body.funnel_stage;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No fields to update." }, { status: 400 });
    }

    await supabase.from("leads").update(updates).eq("id", id);

    // Log stage changes to activity timeline
    if (body.pipeline_stage !== undefined) {
      try {
        await supabase.from("lead_activity").insert({
          lead_id: id,
          type: "stage_changed",
          detail: `Pipeline stage → ${body.pipeline_stage}`,
        });
      } catch {
        // silent
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
