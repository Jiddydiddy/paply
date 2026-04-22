import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const content = body.content as string | undefined;
    if (content === undefined) return NextResponse.json({ error: "content required" }, { status: 400 });

    const supabase = createAdminClient();
    const { data: existing } = await supabase.from("founder_notes").select("id").limit(1).single();
    if (existing) {
      await supabase.from("founder_notes").update({ content, updated_at: new Date().toISOString() }).eq("id", existing.id);
    } else {
      await supabase.from("founder_notes").insert({ content });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
