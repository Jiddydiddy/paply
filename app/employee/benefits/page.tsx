import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import EmployeeBenefitsClient from "@/components/employee/BenefitsClient";

export default async function EmployeeBenefitsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  const { data: customBenefits } = await service
    .from("custom_benefits")
    .select("id, name, description, icon, url, category")
    .eq("organisation_id", orgId)
    .eq("active", true)
    .order("created_at", { ascending: false });

  return (
    <EmployeeBenefitsClient
      customBenefits={(customBenefits ?? []).map((b) => ({
        id: b.id as string,
        name: b.name as string,
        description: (b.description as string | null) ?? null,
        icon: (b.icon as string) ?? "🎁",
        url: (b.url as string | null) ?? null,
        category: (b.category as string) ?? "Other",
      }))}
    />
  );
}
