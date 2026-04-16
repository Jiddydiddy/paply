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
    const benefitType = (body.benefit_type as string) ?? "standard";
    const benefitId = (body.benefit_id as string) ?? "";
    const benefitName = (body.benefit_name as string) ?? "";

    if (!benefitId || !benefitName) {
      return NextResponse.json({ error: "benefit_id and benefit_name required." }, { status: 400 });
    }

    const service = createServiceClient();

    const employeeId =
      (user.app_metadata?.employee_id as string | undefined) ??
      (
        await service
          .from("employees")
          .select("id")
          .eq("organisation_id", orgId)
          .ilike("email", user.email ?? "")
          .maybeSingle()
      ).data?.id ?? null;

    await service.from("benefit_clicks").insert({
      organisation_id: orgId,
      employee_id: employeeId,
      benefit_type: benefitType,
      benefit_id: benefitId,
      benefit_name: benefitName,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/employee/benefit-click] error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
