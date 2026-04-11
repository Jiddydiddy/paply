import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import {
  generatePensionProviderReport,
  renderPensionReportCsv,
} from "@/lib/pensionProviderReport";

// POST /api/admin/pension-report/export
// Body: { requestIds: string[], period?: string }
// Builds the report for the given pension_request ids, marks each one as
// report_submitted_at, and returns CSV.
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) return NextResponse.json({ error: "No organisation." }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const requestIds = (body.requestIds as string[] | undefined) ?? [];
    if (requestIds.length === 0) {
      return NextResponse.json(
        { error: "No requestIds supplied." },
        { status: 400 }
      );
    }
    const period = body.period
      ? new Date(body.period as string)
      : new Date();

    const service = createServiceClient();

    // Scope check — all ids must belong to the caller's org
    const { data: scoped } = await service
      .from("pension_requests")
      .select("id")
      .eq("organisation_id", orgId)
      .in("id", requestIds);

    const allowed = (scoped ?? []).map((r) => r.id as string);
    if (allowed.length !== requestIds.length) {
      return NextResponse.json(
        { error: "One or more requests not found in your organisation." },
        { status: 403 }
      );
    }

    const built = await generatePensionProviderReport(
      orgId,
      allowed,
      period,
      service
    );

    if (!built) {
      return NextResponse.json(
        { error: "Failed to build report." },
        { status: 500 }
      );
    }

    // Mark all included requests as submitted
    await service
      .from("pension_requests")
      .update({ report_submitted_at: new Date().toISOString() })
      .in("id", allowed);

    const csv = renderPensionReportCsv(built.payload);
    const filename = `paply-pension-report-${built.payload.header.report_period}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("[api/admin/pension-report/export] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
