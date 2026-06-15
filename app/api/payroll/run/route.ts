import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createAndSubmitPayRun } from "@/lib/payrun";
import { sendPayslipNotificationEmail } from "@/lib/resend";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const orgId: string | undefined = user.app_metadata?.organisation_id;
    if (!orgId) {
      return NextResponse.json({ error: "No organisation found." }, { status: 400 });
    }

    const { pay_date, lines, totals } = await request.json();

    const service = createServiceClient();

    // Get org details
    const { data: org } = await service
      .from("organisations")
      .select("payrun_employer_id")
      .eq("id", orgId)
      .single();

    // Submit to Payrun.io (RTI to HMRC). Failure is captured and surfaced
    // in the response so the caller can prompt for refile — we still record
    // the cost snapshot and notify employees so the UI stays in sync.
    let rti: { ok: true } | { ok: false; error: string } | { ok: false; error: "not_configured" } =
      { ok: false, error: "not_configured" };

    if (org?.payrun_employer_id) {
      try {
        await createAndSubmitPayRun({
          employer_id: org.payrun_employer_id,
          pay_date,
          employees: lines.map((l: {
            payrun_employee_id: string | null;
            employee_id: string | null;
            gross_pay: number;
            additions: { description: string; amount: number }[];
            deductions: { description: string; amount: number }[];
          }) => ({
            payrun_employee_id: l.payrun_employee_id ?? l.employee_id,
            gross_pay: l.gross_pay,
            additions: l.additions,
            deductions: l.deductions,
          })),
        });
        rti = { ok: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : "RTI submission failed.";
        console.error("Payrun.io RTI submission failed:", err);
        rti = { ok: false, error: message };
      }
    }

    // Get all employees for email notifications and headcount
    const { data: employees } = await service
      .from("employees")
      .select("id, first_name, email, gross_salary")
      .eq("organisation_id", orgId);

    const headcount = employees?.length ?? 0;
    const totalPayrollCost = totals.gross_pay;
    const totalPeopleCost =
      totalPayrollCost + totals.employer_ni;

    // Store cost snapshot
    await service.from("cost_snapshots").insert({
      organisation_id: orgId,
      snapshot_date: pay_date,
      total_payroll_cost: totalPayrollCost,
      total_benefits_cost: 0, // TODO: add benefits costs when benefits module is active
      total_people_cost: totalPeopleCost,
      headcount,
      avg_salary:
        headcount > 0
          ? (employees?.reduce((s, e) => s + e.gross_salary, 0) ?? 0) / headcount
          : 0,
    });

    // Send payslip notifications (fire and forget)
    if (employees) {
      const month = new Date(pay_date).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      });
      await Promise.allSettled(
        employees.map((emp) =>
          sendPayslipNotificationEmail(emp.email, emp.first_name, month)
        )
      );
    }

    return NextResponse.json({ success: true, rti });
  } catch (err) {
    console.error("Payroll run error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
