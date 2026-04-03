import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomeClient from "@/components/employee/HomeClient";

interface OrgBranding {
  name: string;
  display_name: string | null;
  brand_colour: string | null;
  logo_url: string | null;
  ewa_enabled: boolean | null;
}

interface CompanyUpdate {
  id: string;
  title: string;
  body: string;
  media_url: string | null;
  visibility: string;
  allow_reactions: boolean;
  created_at: string;
}

export default async function EmployeeHomePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const [orgRes, updatesRes] = await Promise.all([
    supabase
      .from("organisations")
      .select("name, display_name, brand_colour, logo_url, ewa_enabled")
      .eq("id", orgId)
      .single(),
    supabase
      .from("company_updates")
      .select("id, title, body, media_url, visibility, allow_reactions, created_at")
      .eq("organisation_id", orgId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const org = orgRes.data as OrgBranding | null;
  const updates = (updatesRes.data ?? []) as CompanyUpdate[];

  return (
    <HomeClient
      userName={user.user_metadata?.full_name ?? user.email ?? ""}
      displayName={org?.display_name ?? org?.name ?? "My Paply"}
      brandColour={org?.brand_colour ?? null}
      logoUrl={org?.logo_url ?? null}
      companyUpdates={updates}
    />
  );
}
