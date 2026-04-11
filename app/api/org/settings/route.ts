import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// Allow-list of fields an org admin can update via this route.
const UPDATABLE_FIELDS = new Set([
  "name",
  "payday",
  "payroll_frequency",
  "pension_provider",
  "pension_provider_ref",
  "pension_provider_email",
  "industry",
  "region",
  "display_name",
  "brand_colour",
  "logo_url",
  "ewa_enabled",
]);

export async function PATCH(request: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) {
      return NextResponse.json({ error: "No organisation found." }, { status: 400 });
    }

    const body = (await request.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(body)) {
      if (UPDATABLE_FIELDS.has(key)) {
        updates[key] = value;
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const service = createServiceClient();
    const { data, error } = await service
      .from("organisations")
      .update(updates)
      .eq("id", orgId)
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err) {
    console.error("[api/org/settings] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
