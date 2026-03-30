import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { calculateTotalPeopleCost, isSalarySacrificeEligible } from "@/lib/utils";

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

    const { employees } = await request.json();

    if (!Array.isArray(employees) || employees.length === 0) {
      return NextResponse.json({ error: "At least one employee is required." }, { status: 400 });
    }

    const service = createServiceClient();

    const records = employees.map((emp: {
      first_name: string;
      last_name: string;
      email: string;
      ni_number: string;
      employment_type: string;
      gross_salary: string;
      department: string;
      start_date: string;
    }) => {
      const salary = Number(emp.gross_salary);
      return {
        organisation_id: orgId,
        first_name: emp.first_name.trim(),
        last_name: emp.last_name.trim(),
        email: emp.email.trim().toLowerCase(),
        ni_number: emp.ni_number?.trim().toUpperCase() || null,
        employment_type: emp.employment_type || "full_time",
        gross_salary: salary,
        department: emp.department?.trim() || null,
        start_date: emp.start_date,
        pension_eligible: salary >= 10000, // Auto-enrolment threshold
        salary_sacrifice_eligible: isSalarySacrificeEligible(salary),
      };
    });

    const { error: insertError } = await service
      .from("employees")
      .insert(records);

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to import employees: " + insertError.message },
        { status: 500 }
      );
    }

    // Calculate summary
    const totalAnnualCost = records.reduce(
      (sum, emp) => sum + calculateTotalPeopleCost(emp.gross_salary),
      0
    );
    const salarySacrificeEligible = records.filter(
      (e) => e.salary_sacrifice_eligible
    ).length;

    // Update onboarding status
    await service
      .from("organisations")
      .update({ onboarding_status: "modules_activated" })
      .eq("id", orgId);

    await service
      .from("onboarding_steps")
      .update({ status: "complete", completed_at: new Date().toISOString() })
      .eq("organisation_id", orgId)
      .eq("step_name", "employee_import");

    return NextResponse.json({
      success: true,
      summary: {
        count: records.length,
        totalAnnualCost,
        salarySacrificeEligible,
      },
    });
  } catch (err) {
    console.error("Employee import error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
