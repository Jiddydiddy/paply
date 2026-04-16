import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const name = (body.name as string | undefined)?.trim();
    if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });

    const service = createServiceClient();
    const { data, error } = await service.from("custom_benefits").insert({
      organisation_id: orgId,
      name,
      description: (body.description as string | undefined)?.trim() ?? null,
      icon: (body.icon as string | undefined) ?? "🎁",
      url: (body.url as string | undefined)?.trim() ?? null,
      category: (body.category as string | undefined) ?? "Other",
    }).select("id").single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, id: data?.id });
  } catch (err) {
    console.error("[api/admin/benefits] error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const { id } = await request.json().catch(() => ({ id: "" }));
    if (!id) return NextResponse.json({ error: "id required." }, { status: 400 });

    const service = createServiceClient();
    await service.from("custom_benefits").delete().eq("id", id).eq("organisation_id", orgId);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/admin/benefits DELETE] error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
