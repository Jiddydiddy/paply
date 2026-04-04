import { createAdminClient } from "@/lib/supabase/admin";
import LeadsTable from "./LeadsTable";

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
}

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: { key?: string };
}) {
  if (searchParams.key !== "paply2026") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-2xl font-bold text-cream">Access denied</p>
          <p className="text-cream-muted text-sm">
            Append <code className="bg-surface px-1.5 py-0.5 rounded text-coral">?key=paply2026</code> to the URL.
          </p>
        </div>
      </div>
    );
  }

  const supabase = createAdminClient();
  const { data: leads, error } = await supabase
    .from("leads")
    .select("id, email, phone, company_name, headcount, role, industry, source, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-coral">Error loading leads: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cream font-display">Leads</h1>
            <p className="text-cream-muted text-sm mt-1">
              {leads?.length ?? 0} total · sorted by most recent
            </p>
          </div>
          <LeadsTable leads={leads ?? []} exportOnly />
        </div>

        <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  {["Date", "Email", "Phone", "Company", "Headcount", "Role", "Industry", "Source"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-cream-muted uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(leads ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-cream-muted text-sm">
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
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-sm text-cream">{lead.email}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.phone ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.company_name ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.headcount ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.role ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.industry ?? "—"}</td>
                      <td className="px-4 py-3 text-sm text-cream-muted">{lead.source ?? "—"}</td>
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
