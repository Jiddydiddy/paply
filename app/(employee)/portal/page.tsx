import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function EmployeePortalPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Only employees should reach this page
  const employeeId: string | undefined = user.app_metadata?.employee_id;
  const orgId: string | undefined = user.app_metadata?.organisation_id;
  if (!employeeId || user.app_metadata?.role !== "employee") {
    redirect("/dashboard");
  }

  const service = (await import("@/lib/supabase/server")).createServiceClient();

  const [empRes, orgRes] = await Promise.all([
    service.from("employees")
      .select("first_name, last_name, email, job_title, department, gross_salary, start_date, employment_type, pension_eligible, salary_sacrifice_eligible")
      .eq("id", employeeId)
      .single(),
    service.from("organisations")
      .select("name, plan_tier")
      .eq("id", orgId)
      .single(),
  ]);

  const emp = empRes.data;
  const org = orgRes.data;

  if (!emp) redirect("/login");

  const employerNI = emp.gross_salary > 9100
    ? (emp.gross_salary - 9100) * 0.138
    : 0;
  const pension = emp.pension_eligible ? emp.gross_salary * 0.03 : 0;
  const totalCost = emp.gross_salary + employerNI + pension;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <p className="text-xs text-coral font-semibold uppercase tracking-wider mb-1">{org?.name}</p>
        <h1 className="text-2xl font-bold text-cream">
          Welcome, {emp.first_name}
        </h1>
        <p className="text-cream-muted text-sm mt-1">Your employee portal — payslips, benefits, and your details all in one place.</p>
      </div>

      {/* Your details */}
      <section className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-cream">Your details</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Full name", value: `${emp.first_name} ${emp.last_name}` },
            { label: "Email", value: emp.email },
            { label: "Job title", value: emp.job_title ?? "—" },
            { label: "Department", value: emp.department ?? "—" },
            { label: "Start date", value: formatDate(emp.start_date) },
            { label: "Employment type", value: emp.employment_type.replace(/_/g, " ") },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-cream-muted uppercase tracking-wider font-semibold mb-0.5">{label}</p>
              <p className="text-sm text-cream capitalize">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pay summary */}
      <section className="bg-surface border border-surface-border rounded-2xl p-6">
        <h2 className="text-base font-semibold text-cream mb-4">Pay summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-background rounded-xl p-4">
            <p className="text-xs text-cream-muted uppercase tracking-wider font-semibold mb-1">Gross salary</p>
            <p className="text-xl font-bold text-cream font-mono">{formatCurrency(emp.gross_salary)}</p>
            <p className="text-xs text-cream-muted mt-0.5">per year</p>
          </div>
          <div className="bg-background rounded-xl p-4">
            <p className="text-xs text-cream-muted uppercase tracking-wider font-semibold mb-1">Monthly gross</p>
            <p className="text-xl font-bold text-cream font-mono">{formatCurrency(emp.gross_salary / 12)}</p>
            <p className="text-xs text-cream-muted mt-0.5">before tax</p>
          </div>
          <div className="bg-background rounded-xl p-4">
            <p className="text-xs text-cream-muted uppercase tracking-wider font-semibold mb-1">Total cost to employer</p>
            <p className="text-xl font-bold text-cream font-mono">{formatCurrency(totalCost)}</p>
            <p className="text-xs text-cream-muted mt-0.5">incl. NI &amp; pension</p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-surface border border-surface-border rounded-2xl p-6">
        <h2 className="text-base font-semibold text-cream mb-1">Benefits</h2>
        <p className="text-sm text-cream-muted mb-4">Your current benefit enrolment status.</p>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 border-b border-surface-border">
            <div>
              <p className="text-sm font-medium text-cream">Workplace pension</p>
              <p className="text-xs text-cream-muted mt-0.5">Employer contributes 3% of your salary</p>
            </div>
            {emp.pension_eligible ? (
              <span className="text-xs bg-green-dim border border-green/20 rounded-full px-3 py-1 text-green font-medium">Enrolled</span>
            ) : (
              <span className="text-xs bg-surface-hover border border-surface-border rounded-full px-3 py-1 text-cream-muted">Not eligible</span>
            )}
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-cream">Salary sacrifice</p>
              <p className="text-xs text-cream-muted mt-0.5">Reduce your NI contributions through salary sacrifice</p>
            </div>
            {emp.salary_sacrifice_eligible ? (
              <span className="text-xs bg-blue-500/10 border border-blue-500/20 rounded-full px-3 py-1 text-blue-400 font-medium">Available</span>
            ) : (
              <span className="text-xs bg-surface-hover border border-surface-border rounded-full px-3 py-1 text-cream-muted">Not eligible</span>
            )}
          </div>
        </div>
      </section>

      {/* Payslips */}
      <section className="bg-surface border border-surface-border rounded-2xl p-6">
        <h2 className="text-base font-semibold text-cream mb-1">Payslips</h2>
        <p className="text-sm text-cream-muted mb-4">Your payslips will appear here each month once payroll is processed.</p>
        <div className="bg-background rounded-xl border border-surface-border px-6 py-8 text-center">
          <p className="text-cream-muted text-sm">No payslips yet</p>
          <p className="text-cream-muted/60 text-xs mt-1">Check back after your first pay run</p>
        </div>
      </section>
    </div>
  );
}
