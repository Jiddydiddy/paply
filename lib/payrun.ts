/**
 * Payrun.io API client
 * UK-specific payroll compliance — RTI submissions, payslip generation, HMRC reporting
 */

const BASE_URL = process.env.PAYRUN_API_BASE_URL ?? "https://api.payrun.io";
const API_KEY = process.env.PAYRUN_API_KEY;

async function payrunjFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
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
  return payrunjFetch("/employers", {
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
  return payrunjFetch(`/employers/${payload.employer_id}/employees`, {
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
  const payrun = await payrunjFetch(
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
  await payrunjFetch(
    `/employers/${payload.employer_id}/payruns/${payrun.id}/submit`,
    {
      method: "POST",
    }
  );

  return payrun;
}

export async function getNextPayDate(employerId: string) {
  return payrunjFetch(`/employers/${employerId}/next-pay-date`);
}
