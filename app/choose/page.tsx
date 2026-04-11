import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import PortalSelect from "@/components/portal/PortalSelect";

export default async function ChoosePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Employees don't see the picker — they go straight to their dashboard.
  if (user.app_metadata?.role === "employee") {
    redirect("/employee");
  }

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();
  const { data: org } = await service
    .from("organisations")
    .select("name")
    .eq("id", orgId)
    .single();

  const firstName =
    (user.user_metadata?.full_name as string | undefined)?.split(" ")[0] ??
    user.email?.split("@")[0] ??
    "there";

  return <PortalSelect name={firstName} orgName={org?.name ?? "Your organisation"} />;
}
