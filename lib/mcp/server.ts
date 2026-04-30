import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function db() {
  return createClient(supabaseUrl, supabaseServiceKey);
}

export function createPaplyMcpServer() {
  const server = new McpServer(
    { name: "paply", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  // ── EMPLOYEES ──

  server.tool(
    "list_employees",
    "List all employees in an organisation with name, role, salary, status, and department",
    { organisation_id: z.string().uuid() },
    async ({ organisation_id }) => {
      const { data, error } = await db()
        .from("employees")
        .select("id, first_name, last_name, email, job_title, department, gross_salary, employment_type, status, start_date, pension_eligible, salary_sacrifice_eligible, employee_pension_pct, employer_pension_pct, financial_health_score")
        .eq("organisation_id", organisation_id)
        .order("first_name");
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_employee",
    "Get full details for a single employee by ID",
    { employee_id: z.string().uuid() },
    async ({ employee_id }) => {
      const { data, error } = await db()
        .from("employees")
        .select("*")
        .eq("id", employee_id)
        .single();
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "search_employees",
    "Search employees by name, email, department, or job title",
    {
      organisation_id: z.string().uuid(),
      query: z.string().describe("Search term to match against name, email, department, or job title"),
    },
    async ({ organisation_id, query }) => {
      const q = `%${query}%`;
      const { data, error } = await db()
        .from("employees")
        .select("id, first_name, last_name, email, job_title, department, gross_salary, status")
        .eq("organisation_id", organisation_id)
        .or(`first_name.ilike.${q},last_name.ilike.${q},email.ilike.${q},department.ilike.${q},job_title.ilike.${q}`);
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── PAY & SALARY ──

  server.tool(
    "request_pay_rise",
    "Submit a salary change request for an employee. Creates a payroll_changes record for admin approval.",
    {
      organisation_id: z.string().uuid(),
      employee_id: z.string().uuid(),
      new_salary: z.number().positive().describe("New annual gross salary in GBP"),
      reason: z.string().describe("Reason for the pay rise"),
      effective_date: z.string().describe("Effective date in YYYY-MM-DD format"),
    },
    async ({ organisation_id, employee_id, new_salary, reason, effective_date }) => {
      const { data: emp, error: empErr } = await db()
        .from("employees")
        .select("gross_salary, first_name, last_name")
        .eq("id", employee_id)
        .single();
      if (empErr) return { content: [{ type: "text" as const, text: `Error: ${empErr.message}` }] };

      const { error } = await db().from("payroll_changes").insert({
        organisation_id,
        employee_id,
        change_type: "salary_change",
        effective_date,
        previous_value: { gross_salary: emp.gross_salary },
        new_value: { gross_salary: new_salary },
        notes: reason,
      });
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };

      return {
        content: [{
          type: "text" as const,
          text: `Pay rise requested for ${emp.first_name} ${emp.last_name}: £${emp.gross_salary.toLocaleString()} → £${new_salary.toLocaleString()} effective ${effective_date}. Awaiting admin approval.`,
        }],
      };
    }
  );

  server.tool(
    "compare_salary_to_benchmark",
    "Compare an employee's salary to the Paply network benchmark for their industry and company size",
    {
      organisation_id: z.string().uuid(),
      employee_id: z.string().uuid(),
    },
    async ({ organisation_id, employee_id }) => {
      const { data: emp } = await db()
        .from("employees")
        .select("first_name, last_name, gross_salary, job_title, department")
        .eq("id", employee_id)
        .single();
      const { data: org } = await db()
        .from("organisations")
        .select("industry, region")
        .eq("id", organisation_id)
        .single();
      const { data: emps } = await db()
        .from("employees")
        .select("id")
        .eq("organisation_id", organisation_id)
        .eq("status", "active");

      if (!emp || !org) return { content: [{ type: "text" as const, text: "Employee or org not found" }] };

      const headcount = emps?.length || 0;
      const { data: cache } = await db()
        .from("benchmark_cache")
        .select("median_salary")
        .eq("industry", org.industry)
        .maybeSingle();

      const median = cache?.median_salary;
      const diff = median ? ((emp.gross_salary - median) / median * 100).toFixed(1) : null;

      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            employee: `${emp.first_name} ${emp.last_name}`,
            role: emp.job_title,
            salary: emp.gross_salary,
            industry: org.industry,
            region: org.region,
            headcount,
            benchmark_median: median || "insufficient data",
            vs_benchmark: diff ? `${Number(diff) > 0 ? "+" : ""}${diff}%` : "no benchmark available",
          }, null, 2),
        }],
      };
    }
  );

  // ── APPROVALS ──

  server.tool(
    "list_pending_approvals",
    "List all pending pension and EWA requests for an organisation",
    { organisation_id: z.string().uuid() },
    async ({ organisation_id }) => {
      const [pensions, ewa] = await Promise.all([
        db().from("pension_requests").select("id, employee_id, current_employee_pct, requested_employee_pct, monthly_ni_saving_if_ss, status, created_at, employees(first_name, last_name)").eq("organisation_id", organisation_id).eq("status", "pending"),
        db().from("ewa_requests").select("id, employee_id, amount_requested, transaction_fee, status, created_at, employees(first_name, last_name)").eq("organisation_id", organisation_id).eq("status", "pending"),
      ]);
      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            pension_requests: pensions.data || [],
            ewa_requests: ewa.data || [],
            total_pending: (pensions.data?.length || 0) + (ewa.data?.length || 0),
          }, null, 2),
        }],
      };
    }
  );

  server.tool(
    "approve_pension_request",
    "Approve a pending pension contribution change request",
    {
      request_id: z.string().uuid(),
      approval_type: z.enum(["salary_sacrifice", "standard"]).describe("Whether to apply as salary sacrifice (NI saving) or standard"),
      effective_date: z.string().describe("Effective date in YYYY-MM-DD format"),
    },
    async ({ request_id, approval_type, effective_date }) => {
      const status = approval_type === "salary_sacrifice" ? "approved_ss" : "approved_no_ss";
      const { error } = await db()
        .from("pension_requests")
        .update({ status, approved_at: new Date().toISOString(), effective_from_date: effective_date })
        .eq("id", request_id);
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: `Pension request ${request_id} approved as ${approval_type}, effective ${effective_date}.` }] };
    }
  );

  server.tool(
    "approve_ewa_request",
    "Approve a pending Earned Wage Access request",
    { request_id: z.string().uuid() },
    async ({ request_id }) => {
      const { error } = await db()
        .from("ewa_requests")
        .update({ status: "approved", approved_at: new Date().toISOString() })
        .eq("id", request_id);
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: `EWA request ${request_id} approved.` }] };
    }
  );

  // ── RECOGNITION ──

  server.tool(
    "give_recognition",
    "Give recognition to an employee — a shoutout, thank you, or kudos. Creates a notification visible to the employee.",
    {
      organisation_id: z.string().uuid(),
      employee_id: z.string().uuid(),
      message: z.string().describe("The recognition message, e.g. 'Great work on the client presentation'"),
      from_name: z.string().describe("Name of the person giving recognition"),
      category: z.enum(["shoutout", "kudos", "thank_you", "milestone", "above_and_beyond"]).default("shoutout"),
    },
    async ({ organisation_id, employee_id, message, from_name, category }) => {
      const { data: emp } = await db()
        .from("employees")
        .select("first_name, last_name, auth_user_id")
        .eq("id", employee_id)
        .single();
      if (!emp) return { content: [{ type: "text" as const, text: "Employee not found" }] };

      const { error } = await db().from("notifications").insert({
        organisation_id,
        user_id: emp.auth_user_id,
        type: "recognition",
        title: `${category === "shoutout" ? "Shoutout" : category === "kudos" ? "Kudos" : category === "thank_you" ? "Thank you" : category === "milestone" ? "Milestone" : "Above & Beyond"} from ${from_name}`,
        body: message,
        metadata: { category, from_name, employee_id },
      });
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: `Recognition sent to ${emp.first_name} ${emp.last_name}: "${message}" (${category} from ${from_name})` }] };
    }
  );

  server.tool(
    "list_recognitions",
    "List recent recognition given within an organisation",
    {
      organisation_id: z.string().uuid(),
      limit: z.number().int().min(1).max(50).default(10),
    },
    async ({ organisation_id, limit }) => {
      const { data, error } = await db()
        .from("notifications")
        .select("id, title, body, metadata, created_at")
        .eq("organisation_id", organisation_id)
        .eq("type", "recognition")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── PEOPLE COST ──

  server.tool(
    "get_people_cost",
    "Get total people cost breakdown for an organisation — salaries, employer NI, pension contributions, and NI savings opportunity",
    { organisation_id: z.string().uuid() },
    async ({ organisation_id }) => {
      const { data: emps } = await db()
        .from("employees")
        .select("gross_salary, employment_type, employee_pension_pct, employer_pension_pct, salary_sacrifice_eligible, salary_sacrifice_enabled, status")
        .eq("organisation_id", organisation_id)
        .eq("status", "active");

      if (!emps || emps.length === 0) return { content: [{ type: "text" as const, text: "No active employees found" }] };

      let totalSalary = 0;
      let totalEmployerNI = 0;
      let totalPensionCost = 0;
      let niSavingOpportunity = 0;

      for (const e of emps) {
        const salary = e.gross_salary || 0;
        totalSalary += salary;
        const ni = Math.max(0, (salary - 9100) * 0.138);
        totalEmployerNI += ni;
        const employerPension = salary * ((e.employer_pension_pct || 3) / 100);
        totalPensionCost += employerPension;
        if (e.salary_sacrifice_eligible && !e.salary_sacrifice_enabled) {
          const employeePension = salary * ((e.employee_pension_pct || 5) / 100);
          niSavingOpportunity += (employeePension / 12) * 0.138;
        }
      }

      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            headcount: emps.length,
            total_annual_salary: Math.round(totalSalary),
            total_employer_ni: Math.round(totalEmployerNI),
            total_pension_cost: Math.round(totalPensionCost),
            total_people_cost: Math.round(totalSalary + totalEmployerNI + totalPensionCost),
            monthly_ni_saving_opportunity: Math.round(niSavingOpportunity),
            annual_ni_saving_opportunity: Math.round(niSavingOpportunity * 12),
          }, null, 2),
        }],
      };
    }
  );

  // ── PAYROLL CHANGES ──

  server.tool(
    "list_payroll_changes",
    "List recent payroll changes (pension changes, EWA deductions, salary changes) for an organisation",
    {
      organisation_id: z.string().uuid(),
      unconfirmed_only: z.boolean().default(false).describe("If true, only show changes not yet confirmed"),
    },
    async ({ organisation_id, unconfirmed_only }) => {
      let query = db()
        .from("payroll_changes")
        .select("id, employee_id, change_type, effective_date, previous_value, new_value, notes, included_in_report_at, created_at, employees(first_name, last_name)")
        .eq("organisation_id", organisation_id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (unconfirmed_only) query = query.is("included_in_report_at", null);
      const { data, error } = await query;
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── FINANCIAL HEALTH ──

  server.tool(
    "get_team_financial_health",
    "Get financial health scores for all employees — identifies who might need support",
    { organisation_id: z.string().uuid() },
    async ({ organisation_id }) => {
      const { data, error } = await db()
        .from("employees")
        .select("id, first_name, last_name, financial_health_score, financial_health_updated_at, employee_pension_pct, salary_sacrifice_enabled")
        .eq("organisation_id", organisation_id)
        .eq("status", "active")
        .order("financial_health_score", { ascending: true });
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };

      const scores = data || [];
      const avg = scores.length ? Math.round(scores.reduce((s, e) => s + (e.financial_health_score || 0), 0) / scores.length) : 0;
      const atRisk = scores.filter((e) => (e.financial_health_score || 0) < 50);

      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            average_score: avg,
            total_employees: scores.length,
            at_risk_count: atRisk.length,
            at_risk_employees: atRisk.map((e) => ({
              name: `${e.first_name} ${e.last_name}`,
              score: e.financial_health_score,
              pension_pct: e.employee_pension_pct,
              salary_sacrifice: e.salary_sacrifice_enabled,
            })),
            all_scores: scores.map((e) => ({
              name: `${e.first_name} ${e.last_name}`,
              score: e.financial_health_score,
            })),
          }, null, 2),
        }],
      };
    }
  );

  // ── BENEFITS ──

  server.tool(
    "list_benefits",
    "List all benefits available to employees in an organisation",
    { organisation_id: z.string().uuid() },
    async ({ organisation_id }) => {
      const { data, error } = await db()
        .from("custom_benefits")
        .select("id, title, description, category, external_url, created_at")
        .eq("organisation_id", organisation_id)
        .order("created_at", { ascending: false });
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "add_benefit",
    "Add a new benefit to the organisation's benefits marketplace",
    {
      organisation_id: z.string().uuid(),
      title: z.string(),
      description: z.string(),
      category: z.string().describe("Category like 'Health', 'Financial', 'Lifestyle', 'Wellbeing'"),
      external_url: z.string().url().optional().describe("Link employees click to access the benefit"),
    },
    async ({ organisation_id, title, description, category, external_url }) => {
      const { error } = await db().from("custom_benefits").insert({
        organisation_id,
        title,
        description,
        category,
        external_url,
      });
      if (error) return { content: [{ type: "text" as const, text: `Error: ${error.message}` }] };
      return { content: [{ type: "text" as const, text: `Benefit "${title}" added to the marketplace.` }] };
    }
  );

  // ── ORGANISATION ──

  server.tool(
    "get_organisation",
    "Get organisation details including plan, industry, headcount, and payroll settings",
    { organisation_id: z.string().uuid() },
    async ({ organisation_id }) => {
      const { data: org } = await db()
        .from("organisations")
        .select("*")
        .eq("id", organisation_id)
        .single();
      const { data: emps } = await db()
        .from("employees")
        .select("id")
        .eq("organisation_id", organisation_id)
        .eq("status", "active");
      const { data: mods } = await db()
        .from("organisation_modules")
        .select("module_name, enabled")
        .eq("organisation_id", organisation_id);

      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            ...org,
            active_headcount: emps?.length || 0,
            modules: mods || [],
          }, null, 2),
        }],
      };
    }
  );

  return server;
}
