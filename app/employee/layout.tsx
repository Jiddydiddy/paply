import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EmployeeSidebar from "@/components/employee/EmployeeSidebar";
import BottomNav from "@/components/employee/BottomNav";
import FeedbackWidget from "@/components/FeedbackWidget";

export default async function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const userName = user.user_metadata?.full_name as string | undefined;
  const userEmail = user.email;

  return (
    <div className="flex min-h-screen bg-background">
      <EmployeeSidebar userName={userName} userEmail={userEmail} />
      <main className="flex-1 min-h-screen overflow-x-hidden">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 pb-24 md:pb-10">
          {children}
        </div>
      </main>
      <BottomNav />
      <FeedbackWidget />
    </div>
  );
}
