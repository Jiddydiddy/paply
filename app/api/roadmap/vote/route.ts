import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to vote." }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const itemKey = body.item_key as string | undefined;
    if (!itemKey) return NextResponse.json({ error: "item_key required." }, { status: 400 });

    const service = createServiceClient();
    const orgId = user.app_metadata?.organisation_id as string | undefined;

    // Toggle: if already voted, remove; otherwise add
    const { data: existing } = await service
      .from("roadmap_votes")
      .select("id")
      .eq("item_key", itemKey)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      await service.from("roadmap_votes").delete().eq("id", existing.id);
      return NextResponse.json({ voted: false });
    }

    await service.from("roadmap_votes").insert({
      item_key: itemKey,
      user_id: user.id,
      organisation_id: orgId ?? null,
    });

    return NextResponse.json({ voted: true });
  } catch (err) {
    console.error("[roadmap/vote] error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
