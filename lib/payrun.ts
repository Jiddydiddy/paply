/**
 * Payrun.io API client
 * UK-specific payroll compliance — RTI submissions, payslip generation, HMRC reporting
 */

const BASE_URL = process.env.PAYRUN_API_BASE_URL ?? "https://api.payrun.io";

async function payrunFetch(path: string, options?: RequestInit) {
  const apiKey = process.env.PAYRUN_API_KEY;
  if (!apiKey) {
    throw new Error("PAYRUN_API_KEY is not configured.");
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Payrun.io ${res.status}: ${body}`);
  }

  return res.json();
}

export interface PayrunEmployerPayload {
  name: string;
  paye_reference: string;
  pay_frequency: "weekly" | "fortnightly" | "monthly";
  pay_day: number;
  pension_provider?: string;
}

export async function createPayrunEmployer(payload: PayrunEmployerPayload) {
  return payrunFetch("/employers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface PayrunEmployeePayload {
  employer_id: string;
  first_name: string;
  last_name: string;
  email: string;
  ni_number: string;
  gross_salary: number;
  start_date: string;
  employment_type: "full_time" | "part_time" | "contractor";
}

export async function createPayrunEmployee(payload: PayrunEmployeePayload) {
  return payrunFetch(`/employers/${payload.employer_id}/employees`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface PayrunPayPeriodPayload {
  employer_id: string;
  pay_date: string;
  employees: {
    payrun_employee_id: string;
    gross_pay: number;
    additions?: { description: string; amount: number }[];
    deductions?: { description: string; amount: number }[];
  }[];
}

export async function createAndSubmitPayRun(payload: PayrunPayPeriodPayload) {
  // Step 1: Create pay run
  const payrun = await payrunFetch(
    `/employers/${payload.employer_id}/payruns`,
    {
      method: "POST",
      body: JSON.stringify({
        pay_date: payload.pay_date,
        employees: payload.employees,
      }),
    }
  );

  // Step 2: Submit RTI (Full Payment Submission) to HMRC
  await payrunFetch(
    `/employers/${payload.employer_id}/payruns/${payrun.id}/submit`,
    {
      method: "POST",
    }
  );

  return payrun;
}

export async function getNextPayDate(employerId: string) {
  return payrunFetch(`/employers/${employerId}/next-pay-date`);
}
