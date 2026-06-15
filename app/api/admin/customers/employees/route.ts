import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/auth/requireSuperAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const orgId = request.nextUrl.searchParams.get("orgId");
  if (!orgId) return NextResponse.json({ employees: [] });

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("employees")
    .select("first_name, last_name, email, status, invited_at, financial_health_score")
    .eq("organisation_id", orgId)
    .order("last_name");

  return NextResponse.json({
    employees: (data ?? []).map((e) => ({
      name: `${e.first_name} ${e.last_name}`,
      email: e.email,
      status: e.status,
      invited_at: e.invited_at,
      financial_health_score: e.financial_health_score,
    })),
  });
}
