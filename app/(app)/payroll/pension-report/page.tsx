import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import PensionReportClient from "@/components/payroll/PensionReportClient";

export default async function PensionReportPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const service = createServiceClient();

  const [orgRes, pendingRes] = await Promise.all([
    service
      .from("organisations")
      .select("name, pension_provider, pension_provider_ref, pension_provider_email")
      .eq("id", orgId)
      .single(),
    service
      .from("pension_requests")
      .select(
        "id, current_employee_pct, requested_employee_pct, status, effective_from_date, approved_at, employees(first_name, last_name, ni_number)"
      )
      .eq("organisation_id", orgId)
      .in("status", ["approved_ss", "approved_no_ss"])
      .is("report_submitted_at", null)
      .order("approved_at", { ascending: false }),
  ]);

  const org = orgRes.data as {
    name: string;
    pension_provider: string | null;
    pension_provider_ref: string | null;
    pension_provider_email: string | null;
  } | null;

  const pending = (pendingRes.data ?? []).map((r) => {
    const emp = (
      Array.isArray(r.employees) ? r.employees[0] : r.employees
    ) as {
      first_name: string;
      last_name: string;
      ni_number: string | null;
    } | null;
    return {
      id: r.id as string,
      employee_name: emp ? `${emp.first_name} ${emp.last_name}` : "Unknown",
      ni_number: emp?.ni_number ?? null,
      current_pct: (r.current_employee_pct as number | null) ?? 0,
      new_pct: (r.requested_employee_pct as number) ?? 0,
      salary_sacrifice: r.status === "approved_ss",
      effective_date: (r.effective_from_date as string | null) ?? null,
    };
  });

  return (
    <PensionReportClient
      orgName={org?.name ?? ""}
      provider={org?.pension_provider ?? null}
      providerRef={org?.pension_provider_ref ?? null}
      providerEmail={org?.pension_provider_email ?? null}
      pending={pending}
    />
  );
}
