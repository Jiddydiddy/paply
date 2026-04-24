import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import OutreachClient from "./OutreachClient";

const ADMIN_EMAILS = ["jack.dewhur@gmail.com", "jack@paply.co.uk", "jack@paply.io"];

export default async function OutreachPage({
  searchParams,
}: {
  searchParams: { key?: string };
}) {
  if (searchParams.key !== "paply2026") redirect("/");
  const authClient = createClient();
  const { data: { user } } = await authClient.auth.getUser();
  if (!user || !user.email || !ADMIN_EMAILS.includes(user.email)) redirect("/");

  const supabase = createAdminClient();
  const { data: rows } = await supabase
    .from("linkedin_outreach")
    .select("*")
    .order("created_at", { ascending: false });

  const now = new Date();
  const fourDaysAgo = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const allRows = (rows ?? []).map((r) => ({
    id: r.id as string,
    first_name: (r.first_name as string) ?? "",
    last_name: (r.last_name as string) ?? "",
    company: (r.company as string) ?? "",
    linkedin_url: (r.linkedin_url as string) ?? "",
    industry: (r.industry as string) ?? "",
    headcount: (r.headcount as string) ?? "",
    icp_score: (r.icp_score as number | null) ?? null,
    message_sent: (r.message_sent as string) ?? "",
    date_sent: (r.date_sent as string) ?? "",
    status: (r.status as string) ?? "Sent",
    follow_up_due: (r.follow_up_due as string | null) ?? null,
    notes: (r.notes as string) ?? "",
  }));

  const stats = {
    total: allRows.length,
    sent: allRows.filter((r) => r.status === "Sent").length,
    connected: allRows.filter((r) => r.status === "Connected").length,
    replied: allRows.filter((r) => r.status === "Replied").length,
    secured: allRows.filter((r) => r.status === "Spot secured").length,
    needsChase: allRows.filter((r) =>
      (r.status === "Sent" && r.date_sent <= fourDaysAgo) ||
      (r.status === "Connected" && r.date_sent <= fourDaysAgo)
    ).length,
  };

  return <OutreachClient rows={allRows} stats={stats} />;
}
