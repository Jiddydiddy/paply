import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SettingsClient from "@/components/settings/SettingsClient";
import type { Organisation } from "@/types";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { data: org } = await supabase
    .from("organisations")
    .select("*")
    .eq("id", orgId)
    .single();

  const organisation = org as Organisation | null;

  return (
    <SettingsClient
      orgName={organisation?.name ?? ""}
      companiesHouseNumber={organisation?.companies_house_number ?? null}
      payeReference={organisation?.paye_reference ?? null}
      hmrcVerified={organisation?.hmrc_verified ?? false}
      userEmail={user.email ?? ""}
      userId={user.id}
      planTier={organisation?.plan_tier ?? "starter"}
    />
  );
}
