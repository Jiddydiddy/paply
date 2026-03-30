import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActiveModules } from "@/lib/middleware/checkModuleAccess";
import Sidebar from "@/components/layout/Sidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get organisation data
  const orgId: string | undefined =
    user.app_metadata?.organisation_id ?? user.user_metadata?.organisation_id;

  if (!orgId) {
    redirect("/signup");
  }

  const { data: org } = await supabase
    .from("organisations")
    .select("name, onboarding_status")
    .eq("id", orgId)
    .single();

  // Redirect to onboarding if not live
  if (org && org.onboarding_status !== "live") {
    redirect(`/onboarding/${stepFromStatus(org.onboarding_status)}`);
  }

  const activeModules = await getActiveModules(orgId);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        activeModules={activeModules}
        orgName={org?.name ?? "Your organisation"}
      />
      <main className="flex-1 ml-60 min-h-screen">
        <div className="max-w-7xl mx-auto px-8 py-8">{children}</div>
      </main>
    </div>
  );
}

function stepFromStatus(status: string): string {
  const map: Record<string, string> = {
    signed_up: "company",
    payroll_configured: "payroll",
    employees_imported: "employees",
    modules_activated: "modules",
    call_booked: "complete",
  };
  return map[status] ?? "company";
}
