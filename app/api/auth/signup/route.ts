import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const ONBOARDING_STEPS = [
  "company_details",
  "payroll_setup",
  "employee_import",
  "modules_selection",
  "go_live",
];

export async function POST(request: NextRequest) {
  let userId: string | undefined;

  try {
    const body = await request.json();
    const email: string = body.email?.trim();
    const password: string = body.password;
    const plan: string | undefined = body.plan;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const billablePlans = ["starter", "growth", "scale"] as const;
    const selectedPlan = (billablePlans as readonly string[]).includes(plan ?? "")
      ? (plan as (typeof billablePlans)[number])
      : "starter";

    const admin = createAdminClient();

    // 1. Create auth user (email pre-confirmed so they can sign in immediately)
    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message ?? "Failed to create user." },
        { status: 400 }
      );
    }

    userId = authData.user.id;

    // 2. Create organisation
    const { data: org, error: orgError } = await admin
      .from("organisations")
      .insert({
        name: "My Organisation",
        onboarding_status: "signed_up",
        plan_tier: selectedPlan,
      })
      .select("id, name")
      .single();

    if (orgError || !org) {
      await admin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: `Failed to create organisation: ${orgError?.message}` },
        { status: 500 }
      );
    }

    // 3. Link organisation_id to user JWT claims
    const { error: updateError } = await admin.auth.admin.updateUserById(userId, {
      app_metadata: { organisation_id: org.id },
    });

    if (updateError) {
      console.error("Failed to set org claim:", updateError);
    }

    // 4. Create onboarding steps
    await admin.from("onboarding_steps").insert(
      ONBOARDING_STEPS.map((step_name) => ({
        organisation_id: org.id,
        step_name,
        status: "pending",
      }))
    );

    // 5. Modules are auto-activated by the `trg_activate_all_modules_for_new_org`
    // DB trigger — nothing to do here.

    return NextResponse.json({ success: true, plan: selectedPlan, redirectTo: "/onboarding/company" });
  } catch (err) {
    console.error("[signup] Unhandled error:", err);
    if (userId) {
      try {
        const admin = createAdminClient();
        await admin.auth.admin.deleteUser(userId);
      } catch {}
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error." },
      { status: 500 }
    );
  }
}
