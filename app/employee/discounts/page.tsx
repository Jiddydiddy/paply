import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DiscountsClient from "@/components/employee/DiscountsClient";

export default async function EmployeeDiscountsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <DiscountsClient />;
}
