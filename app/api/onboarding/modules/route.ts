import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const orgId: string | undefined = user.app_metadata?.organisation_id;

    // Get org plan tier
    const { data: org } = await supabase
      .from("organisations")
      .select("plan_tier")
      .eq("id", orgId!)
      .single();

    const planTier = org?.plan_tier ?? "starter";

    // Get modules available on this plan
    const { data: modules } = await supabase
      .from("modules")
      .select("*")
      .contains("available_on", [planTier]);

    return NextResponse.json({ modules: modules ?? [] });
  } catch (err) {
    console.error("Modules fetch error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) {
      return NextResponse.json({ error: "No organisation found." }, { status: 400 });
    }

    const { moduleIds } = await request.json();

    const service = createServiceClient();

    // Delete existing (except Payroll which is always on)
    const { data: payrollModule } = await service
      .from("modules")
      .select("id")
      .eq("name", "Payroll")
      .single();

    await service
      .from("organisation_modules")
      .delete()
      .eq("organisation_id", orgId)
      .neq("module_id", payrollModule?.id ?? "");

    // Insert selected modules
    if (moduleIds.length > 0) {
      const inserts = moduleIds.map((moduleId: string) => ({
        organisation_id: orgId,
        module_id: moduleId,
        activated_by: user.id,
      }));
      await service.from("organisation_modules").upsert(inserts, {
        onConflict: "organisation_id,module_id",
      });
    }

    await service
      .from("organisations")
      .update({ onboarding_status: "call_booked" })
      .eq("id", orgId);

    await service
      .from("onboarding_steps")
      .update({ status: "complete", completed_at: new Date().toISOString() })
      .eq("organisation_id", orgId)
      .eq("step_name", "modules_selection");

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Modules activation error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
