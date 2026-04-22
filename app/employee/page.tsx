import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import HomeClient from "@/components/employee/HomeClient";

interface OrgBranding {
  name: string;
  display_name: string | null;
  brand_colour: string | null;
  logo_url: string | null;
  ewa_enabled: boolean | null;
  payday: number | null;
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

  const service = createServiceClient();

  // Resolve employee id
  let employeeId: string | undefined = user.app_metadata?.employee_id;
  if (!employeeId && user.email) {
    const { data: byEmail } = await service
      .from("employees")
      .select("id")
      .eq("organisation_id", orgId)
      .ilike("email", user.email)
      .maybeSingle();
    employeeId = byEmail?.id as string | undefined;
  }

  const [orgRes, updatesRes, empRes, pendingPensionRes, pendingEwaRes, unreadNotifRes] =
    await Promise.all([
      supabase
        .from("organisations")
        .select("name, display_name, brand_colour, logo_url, ewa_enabled, payday")
        .eq("id", orgId)
        .single(),
      supabase
        .from("company_updates")
        .select("id, title, body, media_url, visibility, allow_reactions, created_at")
        .eq("organisation_id", orgId)
        .order("created_at", { ascending: false })
        .limit(10),
      employeeId
        ? service
            .from("employees")
            .select("gross_salary, financial_health_score, employee_pension_pct, employer_pension_pct, salary_sacrifice_enabled")
            .eq("id", employeeId)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      employeeId
        ? service
            .from("pension_requests")
            .select("id", { count: "exact", head: true })
            .eq("employee_id", employeeId)
            .eq("status", "pending")
        : Promise.resolve({ count: 0 }),
      employeeId
        ? service
            .from("ewa_requests")
            .select("id", { count: "exact", head: true })
            .eq("employee_id", employeeId)
            .eq("status", "pending")
        : Promise.resolve({ count: 0 }),
      employeeId
        ? service
            .from("notifications")
            .select("id", { count: "exact", head: true })
            .eq("employee_id", employeeId)
            .is("read_at", null)
        : Promise.resolve({ count: 0 }),
    ]);

  const org = orgRes.data as OrgBranding | null;
  const updates = (updatesRes.data ?? []) as CompanyUpdate[];
  const emp = empRes.data as {
    gross_salary: number | null;
    financial_health_score: number | null;
    employee_pension_pct: number | null;
    employer_pension_pct: number | null;
    salary_sacrifice_enabled: boolean | null;
  } | null;

  // Monthly gross + next pay date
  const grossAnnual = Number(emp?.gross_salary ?? 0);
  const monthlyGross = grossAnnual / 12;

  const now = new Date();
  const rawPayday = org?.payday ?? 28;
  const safePayday = Math.max(1, Math.min(31, rawPayday));
  const thisMonthPayday = new Date(now.getFullYear(), now.getMonth(), safePayday);
  if (thisMonthPayday.getMonth() !== now.getMonth()) {
    thisMonthPayday.setDate(0);
  }
  const nextPayDate =
    now <= thisMonthPayday
      ? thisMonthPayday
      : (() => {
          const n = new Date(now.getFullYear(), now.getMonth() + 1, safePayday);
          if (n.getMonth() !== (now.getMonth() + 1) % 12) n.setDate(0);
          return n;
        })();

  const pendingCount =
    (pendingPensionRes.count ?? 0) + (pendingEwaRes.count ?? 0);

  return (
    <HomeClient
      userName={user.user_metadata?.full_name ?? user.email ?? ""}
      displayName={org?.display_name ?? org?.name ?? "My Paply"}
      brandColour={org?.brand_colour ?? null}
      logoUrl={org?.logo_url ?? null}
      companyUpdates={updates}
      pay={{
        next_pay_date: nextPayDate.toISOString().slice(0, 10),
        monthly_gross: Number(monthlyGross.toFixed(2)),
        financial_health_score: emp?.financial_health_score ?? null,
        pending_requests_count: pendingCount,
        unread_notifications_count: unreadNotifRes.count ?? 0,
        pension_monthly: Number(
          ((grossAnnual * (Number(emp?.employee_pension_pct ?? 0) + Number(emp?.employer_pension_pct ?? 0))) / 100 / 12).toFixed(2)
        ),
        salary_sacrifice_active: !!emp?.salary_sacrifice_enabled,
        salary_sacrifice_saving: !emp?.salary_sacrifice_enabled
          ? Number(
              ((grossAnnual * Number(emp?.employee_pension_pct ?? 0)) / 100 / 12 * 0.138).toFixed(2)
            )
          : 0,
      }}
    />
  );
}
