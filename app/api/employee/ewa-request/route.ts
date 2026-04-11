import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// POST /api/employee/ewa-request
// Body: { amount_requested: number }
// Called by the employee from /employee/pay — creates a pending EWA
// request. £1.50 flat transaction fee per current product.
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const amount = Number(body.amount_requested);
    if (!amount || amount <= 0 || amount > 10000) {
      return NextResponse.json(
        { error: "amount_requested must be between £0.01 and £10,000." },
        { status: 400 }
      );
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
      ).data?.id;

    if (!employeeId) {
      return NextResponse.json({ error: "Employee record not found." }, { status: 404 });
    }

    const { data: inserted, error } = await service
      .from("ewa_requests")
      .insert({
        organisation_id: orgId,
        employee_id: employeeId,
        amount_requested: amount,
        transaction_fee: 1.5,
        status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: inserted?.id });
  } catch (err) {
    console.error("[api/employee/ewa-request] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
