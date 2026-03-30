import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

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

    const { name, companies_house_number } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Company name is required." }, { status: 400 });
    }

    const service = createServiceClient();

    await service
      .from("organisations")
      .update({
        name: name.trim(),
        companies_house_number: companies_house_number?.trim() || null,
        onboarding_status: "payroll_configured",
      })
      .eq("id", orgId);

    // Update onboarding step
    await service
      .from("onboarding_steps")
      .update({ status: "complete", completed_at: new Date().toISOString() })
      .eq("organisation_id", orgId)
      .eq("step_name", "company_details");

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Onboarding company error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
