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
  let email: string | undefined;
  let userId: string | undefined;

  try {
    const body = await request.json();
    email = body.email?.trim();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // 1. Create auth user
    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message ?? "Failed to create auth user." },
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
      // Non-fatal — user can still proceed
    }

    // 4. Create onboarding steps
    await admin.from("onboarding_steps").insert(
      ONBOARDING_STEPS.map((step_name) => ({
        organisation_id: org.id,
        step_name,
        status: "pending",
      }))
    );

    // 5. Activate Payroll module by default
    const { data: payrollModule } = await admin
      .from("modules")
      .select("id")
      .eq("name", "Payroll")
      .single();

    if (payrollModule) {
      await admin.from("organisation_modules").insert({
        organisation_id: org.id,
        module_id: payrollModule.id,
        activated_by: userId,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[signup] Unhandled error:", err);
    // Clean up auth user if org creation never happened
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
