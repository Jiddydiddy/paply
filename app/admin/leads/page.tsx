import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import LeadsTable from "./LeadsTable";

// Emails that are allowed to access the admin area
const ADMIN_EMAILS = ["jack.dewhur@gmail.com", "jack@paply.co.uk", "jack@paply.io"];

interface Lead {
  id: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  headcount: string | null;
  role: string | null;
  industry: string | null;
  source: string | null;
  created_at: string;
  calc_headcount: number | null;
  calc_avg_salary: number | null;
  calc_industry: string | null;
  calc_region: string | null;
  calc_total_cost: number | null;
  calc_turnover_cost: number | null;
  calc_ni_saving: number | null;
}

function fmt(n: number | null): string {
  if (n == null) return "—";
  return "£" + Math.round(n).toLocaleString("en-GB");
}

function AccessDenied() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-3">
        <p className="text-2xl font-bold text-cream">Access denied</p>
        <p className="text-cream-muted text-sm">You are not authorised to view this page.</p>
      </div>
    </div>
  );
}

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: { key?: string };
}) {
  if (searchParams.key !== "paply2026") {
    return <AccessDenied />;
  }

  // Require an authenticated Paply team member
  const authClient = createClient();
  const { data: { user } } = await authClient.auth.getUser();
  if (!user || !user.email || !ADMIN_EMAILS.includes(user.email)) {
    return <AccessDenied />;
  }

  const supabase = createAdminClient();
  const { data: leads, error } = await supabase
    .from("leads")
    .select("id, email, phone, company_name, headcount, role, industry, source, created_at, calc_headcount, calc_avg_salary, calc_industry, calc_region, calc_total_cost, calc_turnover_cost, calc_ni_saving")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-coral">Error loading leads: {error.message}</p>
      </div>
    );
  }

  const headers = ["Date", "Email", "Phone", "Company", "Headcount", "Role", "Industry", "Source", "Calc HC", "Calc Salary", "Calc Industry", "Calc Region", "Total Cost", "Turnover", "NI Saving"];

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cream font-display">Leads</h1>
            <p className="text-cream-muted text-sm mt-1">
              {leads?.length ?? 0} total · sorted by most recent
            </p>
          </div>
          <LeadsTable leads={(leads ?? []).map((l) => ({
            id: l.id as string,
            email: l.email as string,
            phone: l.phone as string | null,
            company_name: l.company_name as string | null,
            headcount: l.headcount as string | null,
            role: l.role as string | null,
            industry: l.industry as string | null,
            source: l.source as string | null,
            created_at: l.created_at as string,
          }))} exportOnly />
        </div>

        <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  {headers.map((h, i) => (
                    <th
                      key={h}
                      className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap ${i >= 8 ? "text-coral/70" : "text-cream-muted"}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(leads ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={headers.length} className="px-4 py-12 text-center text-cream-muted text-sm">
                      No leads yet.
                    </td>
                  </tr>
                ) : (
                  (leads ?? []).map((lead: Lead) => (
                    <tr
                      key={lead.id}
                      className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-cream-muted whitespace-nowrap">
                        {new Date(lead.created_at).toLocaleDateString("en-GB", {
                          day: "2-digit", month: "short", year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-sm text-cream">{lead.email}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.phone ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.company_name ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.headcount ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.role ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.industry ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.source ?? "—"}</td>
                      {/* Calculator data — coloured coral to distinguish from form data */}
                      <td className="px-4 py-3 text-sm text-coral/70">{lead.calc_headcount ?? "—"}</td>
                      <td className="px-4 py-3 text-sm font-mono text-coral/70">{lead.calc_avg_salary ? fmt(lead.calc_avg_salary) : "—"}</td>
                      <td className="px-4 py-3 text-sm text-coral/70">{lead.calc_industry ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-coral/70">{lead.calc_region ?? "—"}</td>
                      <td className="px-4 py-3 text-sm font-mono text-coral/70">{fmt(lead.calc_total_cost)}</td>
                      <td className="px-4 py-3 text-sm font-mono text-coral/70">{fmt(lead.calc_turnover_cost)}</td>
                      <td className="px-4 py-3 text-sm font-mono text-green/70">{fmt(lead.calc_ni_saving)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
