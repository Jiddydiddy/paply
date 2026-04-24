import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import RoadmapClient from "./RoadmapClient";

export const metadata: Metadata = {
  title: "Internal Roadmap — Paply",
  robots: { index: false, follow: false },
};

export default async function RoadmapPage({
  searchParams,
}: {
  searchParams: { key?: string };
}) {
  if (searchParams.key !== "paply2026") redirect("/");

  const supabase = createAdminClient();

  const [orgsRes, leadsRes, bookedRes, partnersRes, notesRes] = await Promise.all([
    supabase.from("organisations").select("id, plan_tier"),
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }).not("booking_confirmed_at", "is", null),
    supabase.from("partner_pipeline").select("*").order("last_updated", { ascending: false }),
    supabase.from("founder_notes").select("id, content").limit(1).single(),
  ]);

  const prices: Record<string, number> = { starter: 99, growth: 199, scale: 399 };
  const orgs = orgsRes.data ?? [];
  const mrr = orgs.reduce((s, o) => s + (prices[(o.plan_tier as string) ?? "starter"] ?? 0), 0);

  const partners = (partnersRes.data ?? []).map((p) => ({
    id: p.id as string,
    partner_name: p.partner_name as string,
    category: (p.category as string | null) ?? "",
    revenue_model: (p.revenue_model as string | null) ?? "",
    status: (p.status as string) ?? "not_contacted",
    notes: (p.notes as string | null) ?? "",
    last_updated: (p.last_updated as string) ?? "",
  }));

  return (
    <RoadmapClient
      initialStats={{
        totalCustomers: orgs.length,
        mrr,
        totalLeads: leadsRes.count ?? 0,
        demosBooked: bookedRes.count ?? 0,
      }}
      partners={partners}
      founderNotes={(notesRes.data?.content as string | null) ?? ""}
    />
  );
}
