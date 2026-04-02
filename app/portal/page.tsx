import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PortalSelect from "@/components/portal/PortalSelect";

export default async function PortalPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined =
    user.app_metadata?.organisation_id ?? user.user_metadata?.organisation_id;

  if (!orgId) redirect("/signup");

  const { data: org } = await supabase
    .from("organisations")
    .select("name, onboarding_status")
    .eq("id", orgId)
    .single();

  if (org && org.onboarding_status !== "live") {
    const stepMap: Record<string, string> = {
      signed_up: "company",
      payroll_configured: "payroll",
      employees_imported: "employees",
      modules_activated: "modules",
      call_booked: "complete",
    };
    redirect(`/onboarding/${stepMap[org.onboarding_status] ?? "company"}`);
  }

  const name =
    (user.user_metadata?.full_name as string | undefined)?.split(" ")[0] ??
    user.email?.split("@")[0] ??
    "there";

  const orgName = org?.name ?? "Your organisation";

  return <PortalSelect name={name} orgName={orgName} />;
}
