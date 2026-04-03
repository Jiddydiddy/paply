import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PayClient from "@/components/employee/PayClient";

export default async function PayPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { data: org } = await supabase
    .from("organisations")
    .select("ewa_enabled")
    .eq("id", orgId)
    .single();

  const ewaEnabled = !!(org as { ewa_enabled?: boolean | null } | null)?.ewa_enabled;

  return <PayClient ewaEnabled={ewaEnabled} />;
}
