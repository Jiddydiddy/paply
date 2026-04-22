import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();
    const [orgsRes, leadsRes, bookedRes] = await Promise.all([
      supabase.from("organisations").select("id, plan_tier"),
      supabase.from("leads").select("id", { count: "exact", head: true }),
      supabase.from("leads").select("id", { count: "exact", head: true }).not("booking_confirmed_at", "is", null),
    ]);

    const prices: Record<string, number> = { starter: 99, growth: 199, scale: 399 };
    const orgs = orgsRes.data ?? [];
    const mrr = orgs.reduce((s, o) => s + (prices[(o.plan_tier as string) ?? "starter"] ?? 0), 0);

    return NextResponse.json({
      totalCustomers: orgs.length,
      mrr,
      totalLeads: leadsRes.count ?? 0,
      demosBooked: bookedRes.count ?? 0,
    });
  } catch {
    return NextResponse.json({ totalCustomers: 0, mrr: 0, totalLeads: 0, demosBooked: 0 });
  }
}
