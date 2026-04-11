import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { approvePensionRequest, approveEWARequest } from "@/lib/approvals";

// POST /api/admin/approvals
// Body:
//   { type: "pension", id, approvalType: "salary_sacrifice" | "standard", effectiveDate: "YYYY-MM-DD" }
//   { type: "ewa", id }
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const type = body.type as string | undefined;
    const id = body.id as string | undefined;
    if (!type || !id) {
      return NextResponse.json({ error: "type and id required." }, { status: 400 });
    }

    const service = createServiceClient();

    if (type === "pension") {
      const approvalType = body.approvalType as
        | "salary_sacrifice"
        | "standard"
        | undefined;
      if (!approvalType || !["salary_sacrifice", "standard"].includes(approvalType)) {
        return NextResponse.json(
          { error: "approvalType must be 'salary_sacrifice' or 'standard'." },
          { status: 400 }
        );
      }
      const effectiveDate = body.effectiveDate
        ? new Date(body.effectiveDate as string)
        : new Date();

      // Scope check — make sure the request belongs to the caller's org
      const { data: req } = await service
        .from("pension_requests")
        .select("id")
        .eq("id", id)
        .eq("organisation_id", orgId)
        .maybeSingle();
      if (!req) {
        return NextResponse.json({ error: "Request not found." }, { status: 404 });
      }

      const override = !!body.override;
      const result = await approvePensionRequest(
        id,
        user.id,
        approvalType,
        effectiveDate,
        service,
        { override }
      );
      if (!result.success) {
        const status = result.code === "below_nmw" ? 422 : 500;
        return NextResponse.json(
          { error: result.error, code: result.code, nmw: result.nmw },
          { status }
        );
      }
      return NextResponse.json({ success: true });
    }

    if (type === "ewa") {
      const { data: req } = await service
        .from("ewa_requests")
        .select("id")
        .eq("id", id)
        .eq("organisation_id", orgId)
        .maybeSingle();
      if (!req) {
        return NextResponse.json({ error: "Request not found." }, { status: 404 });
      }

      const override = !!body.override;
      const result = await approveEWARequest(id, user.id, service, { override });
      if (!result.success) {
        const status = result.code === "below_nmw" ? 422 : 500;
        return NextResponse.json(
          { error: result.error, code: result.code, nmw: result.nmw },
          { status }
        );
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
  } catch (err) {
    console.error("[api/admin/approvals] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
