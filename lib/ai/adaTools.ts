import type Anthropic from "@anthropic-ai/sdk";
import { createServiceClient } from "@/lib/supabase/server";

export type AdaContext = {
  organisationId: string;
  userId: string;
};

type AdaTool = {
  name: string;
  description: string;
  input_schema: Anthropic.Messages.Tool.InputSchema;
  execute: (input: Record<string, unknown>, ctx: AdaContext) => Promise<string>;
};

async function assertEmployeeInOrg(
  employeeId: string,
  organisationId: string
): Promise<{ id: string; first_name: string; last_name: string; gross_salary: number } | null> {
  const db = createServiceClient();
  const { data } = await db
    .from("employees")
    .select("id, first_name, last_name, gross_salary")
    .eq("id", employeeId)
    .eq("organisation_id", organisationId)
    .maybeSingle();
  return data as { id: string; first_name: string; last_name: string; gross_salary: number } | null;
}

export const adaTools: AdaTool[] = [
  {
    name: "list_employees",
    description:
      "List every employee in the caller's organisation with name, role, salary, status, pension % and financial health score.",
    input_schema: { type: "object", properties: {}, required: [] },
    execute: async (_input, ctx) => {
      const db = createServiceClient();
      const { data, error } = await db
        .from("employees")
        .select(
          "id, first_name, last_name, email, job_title, department, gross_salary, employment_type, status, start_date, pension_eligible, salary_sacrifice_eligible, employee_pension_pct, employer_pension_pct, financial_health_score"
        )
        .eq("organisation_id", ctx.organisationId)
        .order("first_name");
      if (error) return `Error: ${error.message}`;
      return JSON.stringify(data, null, 2);
    },
  },
  {
    name: "search_employees",
    description:
      "Search employees by name, email, department, or job title within the caller's organisation.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search term — matches name, email, department, or job title." },
      },
      required: ["query"],
    },
    execute: async (input, ctx) => {
      const query = String(input.query ?? "").trim();
      if (!query) return "query is required";
      const q = `%${query}%`;
      const db = createServiceClient();
      const { data, error } = await db
        .from("employees")
        .select("id, first_name, last_name, email, job_title, department, gross_salary, status")
        .eq("organisation_id", ctx.organisationId)
        .or(`first_name.ilike.${q},last_name.ilike.${q},email.ilike.${q},department.ilike.${q},job_title.ilike.${q}`);
      if (error) return `Error: ${error.message}`;
      return JSON.stringify(data, null, 2);
    },
  },
  {
    name: "get_employee",
    description: "Get full details for a single employee. Employee must be in the caller's organisation.",
    input_schema: {
      type: "object",
      properties: { employee_id: { type: "string", description: "Employee UUID" } },
      required: ["employee_id"],
    },
    execute: async (input, ctx) => {
      const employeeId = String(input.employee_id ?? "");
      if (!employeeId) return "employee_id is required";
      const db = createServiceClient();
      const { data, error } = await db
        .from("employees")
        .select("*")
        .eq("id", employeeId)
        .eq("organisation_id", ctx.organisationId)
        .maybeSingle();
      if (error) return `Error: ${error.message}`;
      if (!data) return "Employee not found in your organisation.";
      return JSON.stringify(data, null, 2);
    },
  },
  {
    name: "list_pending_approvals",
    description:
      "List all pending pension and EWA requests waiting for admin approval in the caller's organisation.",
    input_schema: { type: "object", properties: {}, required: [] },
    execute: async (_input, ctx) => {
      const db = createServiceClient();
      const [pensions, ewa] = await Promise.all([
        db
          .from("pension_requests")
          .select(
            "id, employee_id, current_employee_pct, requested_employee_pct, monthly_ni_saving_if_ss, status, created_at, employees(first_name, last_name)"
          )
          .eq("organisation_id", ctx.organisationId)
          .eq("status", "pending"),
        db
          .from("ewa_requests")
          .select(
            "id, employee_id, amount_requested, transaction_fee, status, created_at, employees(first_name, last_name)"
          )
          .eq("organisation_id", ctx.organisationId)
          .eq("status", "pending"),
      ]);
      return JSON.stringify(
        {
          pension_requests: pensions.data ?? [],
          ewa_requests: ewa.data ?? [],
          total_pending: (pensions.data?.length ?? 0) + (ewa.data?.length ?? 0),
        },
        null,
        2
      );
    },
  },
  {
    name: "get_people_cost",
    description:
      "Total people-cost breakdown for the organisation: salary, employer NI, pension cost, plus monthly/annual NI-saving opportunity from un-enabled salary sacrifice.",
    input_schema: { type: "object", properties: {}, required: [] },
    execute: async (_input, ctx) => {
      const db = createServiceClient();
      const { data: emps } = await db
        .from("employees")
        .select(
          "gross_salary, employment_type, employee_pension_pct, employer_pension_pct, salary_sacrifice_eligible, salary_sacrifice_enabled, status"
        )
        .eq("organisation_id", ctx.organisationId)
        .eq("status", "active");

      if (!emps || emps.length === 0) return "No active employees found.";

      let totalSalary = 0;
      let totalEmployerNI = 0;
      let totalPensionCost = 0;
      let niSavingOpportunity = 0;

      for (const e of emps) {
        const salary = Number(e.gross_salary ?? 0);
        totalSalary += salary;
        totalEmployerNI += Math.max(0, (salary - 9100) * 0.138);
        totalPensionCost += salary * (Number(e.employer_pension_pct ?? 3) / 100);
        if (e.salary_sacrifice_eligible && !e.salary_sacrifice_enabled) {
          const employeePension = salary * (Number(e.employee_pension_pct ?? 5) / 100);
          niSavingOpportunity += (employeePension / 12) * 0.138;
        }
      }

      return JSON.stringify(
        {
          headcount: emps.length,
          total_annual_salary: Math.round(totalSalary),
          total_employer_ni: Math.round(totalEmployerNI),
          total_pension_cost: Math.round(totalPensionCost),
          total_people_cost: Math.round(totalSalary + totalEmployerNI + totalPensionCost),
          monthly_ni_saving_opportunity: Math.round(niSavingOpportunity),
          annual_ni_saving_opportunity: Math.round(niSavingOpportunity * 12),
        },
        null,
        2
      );
    },
  },
  {
    name: "get_team_financial_health",
    description:
      "Average financial-health score for the team, plus a list of employees flagged at-risk (score < 50).",
    input_schema: { type: "object", properties: {}, required: [] },
    execute: async (_input, ctx) => {
      const db = createServiceClient();
      const { data, error } = await db
        .from("employees")
        .select(
          "id, first_name, last_name, financial_health_score, financial_health_updated_at, employee_pension_pct, salary_sacrifice_enabled"
        )
        .eq("organisation_id", ctx.organisationId)
        .eq("status", "active")
        .order("financial_health_score", { ascending: true });
      if (error) return `Error: ${error.message}`;

      const scores = data ?? [];
      const avg = scores.length
        ? Math.round(scores.reduce((s, e) => s + Number(e.financial_health_score ?? 0), 0) / scores.length)
        : 0;
      const atRisk = scores.filter((e) => Number(e.financial_health_score ?? 0) < 50);

      return JSON.stringify(
        {
          average_score: avg,
          total_employees: scores.length,
          at_risk_count: atRisk.length,
          at_risk_employees: atRisk.map((e) => ({
            name: `${e.first_name} ${e.last_name}`,
            score: e.financial_health_score,
            pension_pct: e.employee_pension_pct,
            salary_sacrifice: e.salary_sacrifice_enabled,
          })),
        },
        null,
        2
      );
    },
  },
  {
    name: "list_payroll_changes",
    description:
      "Recent payroll changes (salary changes, pension changes, EWA deductions) for the caller's organisation.",
    input_schema: {
      type: "object",
      properties: {
        unconfirmed_only: {
          type: "boolean",
          description: "If true, only show changes not yet included in a payroll report.",
        },
      },
      required: [],
    },
    execute: async (input, ctx) => {
      const db = createServiceClient();
      let query = db
        .from("payroll_changes")
        .select(
          "id, employee_id, change_type, effective_date, previous_value, new_value, notes, included_in_report_at, created_at, employees(first_name, last_name)"
        )
        .eq("organisation_id", ctx.organisationId)
        .order("created_at", { ascending: false })
        .limit(50);
      if (input.unconfirmed_only) query = query.is("included_in_report_at", null);
      const { data, error } = await query;
      if (error) return `Error: ${error.message}`;
      return JSON.stringify(data, null, 2);
    },
  },
  {
    name: "list_benefits",
    description: "List all benefits available to employees in the caller's organisation.",
    input_schema: { type: "object", properties: {}, required: [] },
    execute: async (_input, ctx) => {
      const db = createServiceClient();
      const { data, error } = await db
        .from("custom_benefits")
        .select("id, name, description, category, url, created_at")
        .eq("organisation_id", ctx.organisationId)
        .order("created_at", { ascending: false });
      if (error) return `Error: ${error.message}`;
      return JSON.stringify(data, null, 2);
    },
  },
  {
    name: "get_organisation",
    description: "Organisation details: plan, industry, headcount, payroll settings, and active modules.",
    input_schema: { type: "object", properties: {}, required: [] },
    execute: async (_input, ctx) => {
      const db = createServiceClient();
      const [{ data: org }, { data: emps }, { data: mods }] = await Promise.all([
        db.from("organisations").select("*").eq("id", ctx.organisationId).single(),
        db.from("employees").select("id").eq("organisation_id", ctx.organisationId).eq("status", "active"),
        db.from("organisation_modules").select("module_name, enabled").eq("organisation_id", ctx.organisationId),
      ]);
      return JSON.stringify(
        {
          ...org,
          active_headcount: emps?.length ?? 0,
          modules: mods ?? [],
        },
        null,
        2
      );
    },
  },
  {
    name: "request_pay_rise",
    description:
      "Queue a salary change for admin approval. Writes a payroll_changes record. Always confirm the change with the user before calling.",
    input_schema: {
      type: "object",
      properties: {
        employee_id: { type: "string", description: "Employee UUID" },
        new_salary: { type: "number", description: "New annual gross salary in GBP" },
        reason: { type: "string", description: "Reason for the pay rise" },
        effective_date: { type: "string", description: "Effective date in YYYY-MM-DD format" },
      },
      required: ["employee_id", "new_salary", "reason", "effective_date"],
    },
    execute: async (input, ctx) => {
      const employeeId = String(input.employee_id ?? "");
      const newSalary = Number(input.new_salary ?? 0);
      const reason = String(input.reason ?? "");
      const effectiveDate = String(input.effective_date ?? "");
      if (!employeeId || !newSalary || !reason || !effectiveDate) {
        return "employee_id, new_salary, reason, effective_date all required.";
      }
      const emp = await assertEmployeeInOrg(employeeId, ctx.organisationId);
      if (!emp) return "Employee not found in your organisation.";

      const db = createServiceClient();
      const { error } = await db.from("payroll_changes").insert({
        organisation_id: ctx.organisationId,
        employee_id: emp.id,
        change_type: "salary_change",
        effective_date: effectiveDate,
        previous_value: { gross_salary: emp.gross_salary },
        new_value: { gross_salary: newSalary },
        notes: reason,
      });
      if (error) return `Error: ${error.message}`;

      return `Queued: ${emp.first_name} ${emp.last_name} £${Number(emp.gross_salary).toLocaleString()} → £${newSalary.toLocaleString()} effective ${effectiveDate}. Awaiting admin approval.`;
    },
  },
  {
    name: "give_recognition",
    description:
      "Send a recognition / kudos / thank-you / shoutout notification to an employee. Useful when the user says 'shout out X for…'.",
    input_schema: {
      type: "object",
      properties: {
        employee_id: { type: "string", description: "Employee UUID" },
        message: { type: "string", description: "The recognition message." },
        from_name: { type: "string", description: "Name of the person giving recognition." },
        category: {
          type: "string",
          enum: ["shoutout", "kudos", "thank_you", "milestone", "above_and_beyond"],
        },
      },
      required: ["employee_id", "message", "from_name"],
    },
    execute: async (input, ctx) => {
      const employeeId = String(input.employee_id ?? "");
      const message = String(input.message ?? "");
      const fromName = String(input.from_name ?? "");
      const category = String(input.category ?? "shoutout");
      if (!employeeId || !message || !fromName) {
        return "employee_id, message, from_name are required.";
      }
      const db = createServiceClient();
      const { data: emp } = await db
        .from("employees")
        .select("first_name, last_name, auth_user_id")
        .eq("id", employeeId)
        .eq("organisation_id", ctx.organisationId)
        .maybeSingle();
      if (!emp) return "Employee not found in your organisation.";

      const titlePrefix =
        category === "kudos" ? "Kudos"
          : category === "thank_you" ? "Thank you"
          : category === "milestone" ? "Milestone"
          : category === "above_and_beyond" ? "Above & Beyond"
          : "Shoutout";

      const { error } = await db.from("notifications").insert({
        organisation_id: ctx.organisationId,
        user_id: emp.auth_user_id,
        type: "recognition",
        title: `${titlePrefix} from ${fromName}`,
        body: message,
        metadata: { category, from_name: fromName, employee_id: employeeId },
      });
      if (error) return `Error: ${error.message}`;
      return `Recognition sent to ${emp.first_name} ${emp.last_name}: "${message}" (${category} from ${fromName}).`;
    },
  },
];

export function adaToolsForAnthropic(): Anthropic.Messages.Tool[] {
  return adaTools.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: t.input_schema,
  }));
}

export async function runAdaTool(
  name: string,
  input: Record<string, unknown>,
  ctx: AdaContext
): Promise<string> {
  const tool = adaTools.find((t) => t.name === name);
  if (!tool) return `Unknown tool: ${name}`;
  try {
    return await tool.execute(input, ctx);
  } catch (err) {
    return `Tool error: ${err instanceof Error ? err.message : "unknown"}`;
  }
}
