import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { sendOnboardingCompleteEmail } from "@/lib/resend";

export async function POST() {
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

    const service = createServiceClient();

    const { data: org } = await service
      .from("organisations")
      .update({
        onboarding_status: "live",
        went_live_at: new Date().toISOString(),
      })
      .eq("id", orgId)
      .select("name")
      .single();

    await service
      .from("onboarding_steps")
      .update({ status: "complete", completed_at: new Date().toISOString() })
      .eq("organisation_id", orgId)
      .eq("step_name", "go_live");

    // Send congratulations email
    try {
      await sendOnboardingCompleteEmail(user.email!, org?.name ?? "Your organisation");
    } catch (err) {
      console.error("Onboarding complete email failed:", err);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Onboarding complete error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
