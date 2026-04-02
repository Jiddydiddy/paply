import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AIPageClient from "@/components/ai/AIPageClient";

export default async function AIPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const [employeesRes, orgRes] = await Promise.all([
    supabase.from("employees").select("id").eq("organisation_id", orgId),
    supabase.from("organisations").select("name, payrun_employer_id").eq("id", orgId).single(),
  ]);

  const employeeCount = employeesRes.data?.length ?? 0;
  const isPayrunConfigured = !!orgRes.data?.payrun_employer_id;

  return (
    <AIPageClient
      userEmail={user.email ?? ""}
      userName={user.user_metadata?.full_name ?? user.email ?? ""}
      employeeCount={employeeCount}
      isPayrunConfigured={isPayrunConfigured}
    />
  );
}
