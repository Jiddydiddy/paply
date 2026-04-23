export type PlanTier = "starter" | "growth" | "scale" | "enterprise";

export const PLAN_SEAT_LIMITS: Record<PlanTier, number> = {
  starter: 10,
  growth: 50,
  scale: 250,
  enterprise: 99999,
};

export const PLAN_PRICES_GBP: Record<Exclude<PlanTier, "enterprise">, number> = {
  starter: 99,
  growth: 199,
  scale: 399,
};

export type OnboardingStatus =
  | "signed_up"
  | "payroll_configured"
  | "employees_imported"
  | "modules_activated"
  | "call_booked"
  | "live";

export type EmploymentType = "full_time" | "part_time" | "contractor";

export type StepStatus = "pending" | "in_progress" | "complete" | "blocked";

export type ReferralStatus = "pending" | "active" | "churned";

export interface Organisation {
  id: string;
  name: string;
  companies_house_number: string | null;
  paye_reference: string | null;
  hmrc_verified: boolean;
  plan_tier: PlanTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  onboarding_status: OnboardingStatus;
  payrun_employer_id: string | null;
  accountant_partner_id: string | null;
  created_at: string;
  went_live_at: string | null;
}

export type EmployeeStatus = 'active' | 'inactive' | 'on_leave' | 'probation';

export type DepartureReason = 'resigned' | 'dismissed' | 'redundancy' | 'end_of_contract' | 'retired' | 'other';

export interface Employee {
  id: string;
  organisation_id: string;
  first_name: string;
  last_name: string;
  email: string;
  ni_number: string | null;
  employment_type: EmploymentType;
  gross_salary: number;
  department: string | null;
  start_date: string;
  pension_eligible: boolean;
  salary_sacrifice_eligible: boolean;
  payrun_employee_id: string | null;
  created_at: string;
  // Lifecycle fields (added via migration 20260404)
  status?: EmployeeStatus;
  end_date?: string | null;
  departure_reason?: DepartureReason | null;
  job_title?: string | null;
  // Invite fields (added via migration 20260407)
  auth_user_id?: string | null;
  invite_status?: "not_invited" | "invited" | "active";
  // Pension fields (added via migration 20260411)
  employee_pension_pct?: number | null;
  employer_pension_pct?: number | null;
  salary_sacrifice_enabled?: boolean;
}

export type InviteStatus = "not_invited" | "invited" | "active";

export interface EmployeeInvite {
  id: string;
  employee_id: string;
  organisation_id: string;
  token: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

export interface Module {
  id: string;
  name: string;
  description: string;
  available_on: PlanTier[];
}

export interface OrganisationModule {
  organisation_id: string;
  module_id: string;
  activated_at: string;
  activated_by: string;
  module?: Module;
}

export interface OnboardingStep {
  id: string;
  organisation_id: string;
  step_name: string;
  status: StepStatus;
  completed_at: string | null;
  notes: string | null;
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  revenue_share_pct: number;
  stripe_account_id: string | null;
  created_at: string;
}

export interface PartnerReferral {
  id: string;
  partner_id: string;
  organisation_id: string;
  referral_date: string;
  status: ReferralStatus;
}

export interface CostSnapshot {
  id: string;
  organisation_id: string;
  snapshot_date: string;
  total_payroll_cost: number;
  total_benefits_cost: number;
  total_people_cost: number;
  headcount: number;
  avg_salary: number;
  created_at: string;
}

// UK salary benchmarking data by department (MVP hardcoded, v2 replace with API)
export interface BenchmarkData {
  department: string;
  market_median: number;
}

export const UK_SALARY_BENCHMARKS: BenchmarkData[] = [
  { department: "Engineering", market_median: 75000 },
  { department: "Product", market_median: 70000 },
  { department: "Design", market_median: 58000 },
  { department: "Sales", market_median: 52000 },
  { department: "Marketing", market_median: 48000 },
  { department: "Finance", market_median: 60000 },
  { department: "HR", market_median: 45000 },
  { department: "Operations", market_median: 42000 },
  { department: "Customer Success", market_median: 40000 },
  { department: "Legal", market_median: 72000 },
  { department: "Data", market_median: 68000 },
  { department: "Management", market_median: 90000 },
];

// UK NI thresholds (2024/25)
export const NI_PRIMARY_THRESHOLD = 12570;
export const SALARY_SACRIFICE_THRESHOLD = 12570;
export const EMPLOYER_NI_RATE = 0.138; // 13.8%
export const EMPLOYER_NI_THRESHOLD = 9100; // Secondary threshold per year
