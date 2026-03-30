create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

create type plan_tier as enum ('starter', 'growth', 'scale', 'enterprise');
create type onboarding_status as enum ('signed_up', 'payroll_configured', 'employees_imported', 'modules_activated', 'call_booked', 'live');
create type employment_type as enum ('full_time', 'part_time', 'contractor');
create type step_status as enum ('pending', 'in_progress', 'complete', 'blocked');
create type referral_status as enum ('pending', 'active', 'churned');

create or replace function get_organisation_id()
returns uuid language sql stable as $$
  select (auth.jwt() ->> 'organisation_id')::uuid;
$$;

create table partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  revenue_share_pct numeric not null default 15,
  stripe_account_id text,
  created_at timestamptz not null default now()
);

create table organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  companies_house_number text,
  paye_reference text,
  hmrc_verified boolean not null default false,
  plan_tier plan_tier not null default 'starter',
  stripe_customer_id text,
  stripe_subscription_id text,
  onboarding_status onboarding_status not null default 'signed_up',
  payrun_employer_id text,
  accountant_partner_id uuid references partners(id),
  created_at timestamptz not null default now(),
  went_live_at timestamptz
);

alter table organisations enable row level security;
create policy "orgs: members can read their own org" on organisations for select using (id = get_organisation_id());
create policy "orgs: members can update their own org" on organisations for update using (id = get_organisation_id());
create policy "orgs: service role full access" on organisations for all using (auth.role() = 'service_role');

create table employees (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisations(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text not null,
  ni_number text,
  employment_type employment_type not null default 'full_time',
  gross_salary numeric not null default 0,
  department text,
  start_date date not null,
  pension_eligible boolean not null default false,
  salary_sacrifice_eligible boolean not null default false,
  payrun_employee_id text,
  created_at timestamptz not null default now()
);

alter table employees enable row level security;
create policy "employees: org members can read" on employees for select using (organisation_id = get_organisation_id());
create policy "employees: org members can insert" on employees for insert with check (organisation_id = get_organisation_id());
create policy "employees: org members can update" on employees for update using (organisation_id = get_organisation_id());
create policy "employees: org members can delete" on employees for delete using (organisation_id = get_organisation_id());
create policy "employees: service role full access" on employees for all using (auth.role() = 'service_role');

create table modules (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null,
  available_on text[] not null default '{starter,growth,scale,enterprise}'
);

alter table modules enable row level security;
create policy "modules: authenticated users can read" on modules for select using (auth.role() = 'authenticated');
create policy "modules: service role full access" on modules for all using (auth.role() = 'service_role');

create table organisation_modules (
  organisation_id uuid not null references organisations(id) on delete cascade,
  module_id uuid not null references modules(id) on delete cascade,
  activated_at timestamptz not null default now(),
  activated_by uuid not null references auth.users(id),
  primary key (organisation_id, module_id)
);

alter table organisation_modules enable row level security;
create policy "org_modules: org members can read" on organisation_modules for select using (organisation_id = get_organisation_id());
create policy "org_modules: org members can insert" on organisation_modules for insert with check (organisation_id = get_organisation_id());
create policy "org_modules: org members can delete" on organisation_modules for delete using (organisation_id = get_organisation_id());
create policy "org_modules: service role full access" on organisation_modules for all using (auth.role() = 'service_role');

create table onboarding_steps (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisations(id) on delete cascade,
  step_name text not null,
  status step_status not null default 'pending',
  completed_at timestamptz,
  notes text
);

alter table onboarding_steps enable row level security;
create policy "onboarding_steps: org members can read" on onboarding_steps for select using (organisation_id = get_organisation_id());
create policy "onboarding_steps: org members can update" on onboarding_steps for update using (organisation_id = get_organisation_id());
create policy "onboarding_steps: service role full access" on onboarding_steps for all using (auth.role() = 'service_role');

create table partner_referrals (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references partners(id),
  organisation_id uuid not null references organisations(id) on delete cascade,
  referral_date timestamptz not null default now(),
  status referral_status not null default 'pending'
);

alter table partner_referrals enable row level security;
create policy "partner_referrals: org members can read their referral" on partner_referrals for select using (organisation_id = get_organisation_id());
create policy "partner_referrals: service role full access" on partner_referrals for all using (auth.role() = 'service_role');

create table cost_snapshots (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisations(id) on delete cascade,
  snapshot_date date not null,
  total_payroll_cost numeric not null default 0,
  total_benefits_cost numeric not null default 0,
  total_people_cost numeric not null default 0,
  headcount integer not null default 0,
  avg_salary numeric not null default 0,
  created_at timestamptz not null default now()
);

alter table cost_snapshots enable row level security;
create policy "cost_snapshots: org members can read" on cost_snapshots for select using (organisation_id = get_organisation_id());
create policy "cost_snapshots: org members can insert" on cost_snapshots for insert with check (organisation_id = get_organisation_id());
create policy "cost_snapshots: service role full access" on cost_snapshots for all using (auth.role() = 'service_role');

insert into modules (name, description, available_on) values
  ('Payroll', 'Full HMRC-compliant UK payroll with RTI submissions', '{starter,growth,scale,enterprise}'),
  ('Benefits Marketplace', 'Employee benefits portal with salary sacrifice and perks', '{growth,scale,enterprise}'),
  ('Salary Sacrifice', 'Pension, cycle-to-work, EV, and tech salary sacrifice schemes', '{growth,scale,enterprise}'),
  ('Benchmarking', 'Real-time salary benchmarking against UK market data', '{scale,enterprise}'),
  ('Advanced Reporting', 'Custom reports, board packs, and cost analytics exports', '{scale,enterprise}'),
  ('Accountant Portal', 'White-label portal for accountant partners to manage clients', '{enterprise}');

create or replace function set_organisation_claim(user_id uuid, org_id uuid)
returns void language plpgsql security definer as $$
begin
  update auth.users
  set raw_app_meta_data = raw_app_meta_data || jsonb_build_object('organisation_id', org_id::text)
  where id = user_id;
end;
$$;
