import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDate, calculateTotalPeopleCost } from "@/lib/utils";
import type { Employee } from "@/types";

export default async function EmployeesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!orgId) redirect("/signup");

  const { data: employees } = await supabase
    .from("employees")
    .select("*")
    .eq("organisation_id", orgId)
    .order("last_name");

  const emp = (employees ?? []) as Employee[];

  const totalAnnualCost = emp.reduce(
    (s, e) => s + calculateTotalPeopleCost(e.gross_salary),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Employees</h1>
          <p className="text-sm text-cream-muted mt-0.5">
            {emp.length} people · {formatCurrency(totalAnnualCost)} annual total cost
          </p>
        </div>
      </div>

      <Card noPadding>
        {emp.length === 0 ? (
          <div className="p-8 text-center text-cream-muted text-sm">
            No employees yet. Add them via Settings or re-run the import.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {["Name", "Department", "Type", "Salary", "Annual cost", "Start date", "Flags"].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-medium text-cream-muted/70 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {emp.map((e) => (
                <tr key={e.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-cream">
                      {e.first_name} {e.last_name}
                    </p>
                    <p className="text-xs text-cream-muted">{e.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-cream-muted">
                    {e.department ?? "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="default">
                      {e.employment_type.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-cream">
                    {formatCurrency(e.gross_salary)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-cream-muted">
                    {formatCurrency(calculateTotalPeopleCost(e.gross_salary))}
                  </td>
                  <td className="px-5 py-3.5 text-cream-muted">
                    {formatDate(e.start_date)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-1 flex-wrap">
                      {e.pension_eligible && (
                        <Badge variant="green">Pension</Badge>
                      )}
                      {e.salary_sacrifice_eligible && (
                        <Badge variant="blue">Sal. sacrifice</Badge>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
