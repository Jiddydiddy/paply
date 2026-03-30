import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createPayrunEmployer } from "@/lib/payrun";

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

    const { paye_reference, pay_frequency, pay_day, pension_provider } =
      await request.json();

    if (!paye_reference?.trim()) {
      return NextResponse.json({ error: "PAYE reference is required." }, { status: 400 });
    }

    const service = createServiceClient();

    // Get org name for Payrun.io
    const { data: org } = await service
      .from("organisations")
      .select("name")
      .eq("id", orgId)
      .single();

    // Register employer with Payrun.io
    let payrunjEmployerId: string | null = null;
    try {
      const employer = await createPayrunEmployer({
        name: org?.name ?? "Unknown",
        paye_reference: paye_reference.trim(),
        pay_frequency,
        pay_day: Number(pay_day),
        pension_provider: pension_provider?.trim() || undefined,
      });
      payrunjEmployerId = employer.id ?? employer.employer_id ?? null;
    } catch (err) {
      console.error("Payrun.io registration failed:", err);
      // Non-fatal for MVP — store details and retry later
    }

    await service
      .from("organisations")
      .update({
        paye_reference: paye_reference.trim(),
        payrun_employer_id: payrunjEmployerId,
        onboarding_status: "employees_imported",
      })
      .eq("id", orgId);

    await service
      .from("onboarding_steps")
      .update({ status: "complete", completed_at: new Date().toISOString() })
      .eq("organisation_id", orgId)
      .eq("step_name", "payroll_setup");

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Onboarding payroll error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
