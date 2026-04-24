import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActiveModules } from "@/lib/middleware/checkModuleAccess";
import Sidebar from "@/components/layout/Sidebar";
import FeedbackWidget from "@/components/FeedbackWidget";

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

  // Skip onboarding redirect — customers go straight to dashboard after payment.
  // The getting-started checklist on the dashboard handles setup guidance now.

  const activeModules = await getActiveModules(orgId);

  const userName = user.user_metadata?.full_name as string | undefined;
  const userEmail = user.email;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        activeModules={activeModules}
        orgName={org?.name ?? "Your organisation"}
        userName={userName}
        userEmail={userEmail}
      />
      <main className="flex-1 min-h-screen overflow-x-hidden pt-14 md:pt-0">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-8">
          {children}
        </div>
      </main>
      <FeedbackWidget />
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
