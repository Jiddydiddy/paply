-- ─────────────────────────────────────────────────────────────
-- PART 1 — Extend existing tables
-- ─────────────────────────────────────────────────────────────

-- employees: pension percentages, salary sacrifice flag, health score
alter table public.employees
  add column if not exists employee_pension_pct numeric(5,2),
  add column if not exists employer_pension_pct numeric(5,2),
  add column if not exists salary_sacrifice_enabled boolean not null default false,
  add column if not exists financial_health_score integer,
  add column if not exists financial_health_updated_at timestamptz;

-- organisations: pension provider config + payroll frequency
alter table public.organisations
  add column if not exists payday integer check (payday between 1 and 31),
  add column if not exists pension_provider text,
  add column if not exists pension_provider_ref text,
  add column if not exists pension_provider_email text,
  add column if not exists payroll_frequency text
    check (payroll_frequency in ('monthly','weekly','fortnightly','four_weekly'))
    default 'monthly';

-- ─────────────────────────────────────────────────────────────
-- PART 2 — New tables
-- ─────────────────────────────────────────────────────────────

-- Pension change requests submitted by employees
create table if not exists public.pension_requests (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  current_employee_pct numeric(5,2),
  current_employer_pct numeric(5,2),
  requested_employee_pct numeric(5,2) not null,
  monthly_ni_saving_if_ss numeric(10,2),
  status text not null default 'pending'
    check (status in ('pending','approved_ss','approved_no_ss','rejected')),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  effective_from_date date,
  report_submitted_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

-- Earned Wage Access requests
create table if not exists public.ewa_requests (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  amount_requested numeric(10,2) not null,
  transaction_fee numeric(10,2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending','approved','paid','rejected')),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  paid_at timestamptz,
  payroll_period date,
  notes text,
  created_at timestamptz not null default now()
);

-- Payroll change log — single source of truth for what payroll needs to
-- apply this period. Populated by the approval service; consumed by the
-- payroll report + any real payroll provider integration.
create table if not exists public.payroll_changes (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  change_type text not null
    check (change_type in ('pension_change','ewa_deduction','salary_change','starter','leaver')),
  effective_date date not null,
  previous_value jsonb,
  new_value jsonb,
  notes text,
  included_in_report_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Formal reports sent to pension providers
create table if not exists public.pension_provider_reports (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  pension_provider text,
  report_period date not null,
  report_type text not null
    check (report_type in ('contribution_changes','new_members','leavers','monthly_schedule')),
  employee_count integer not null default 0,
  report_data jsonb,
  pdf_generated_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

-- In-app notifications — powers Olive nudges and any future badge/bell UI.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- PART 3 — Indexes
-- ─────────────────────────────────────────────────────────────

create index if not exists idx_pension_requests_org_status
  on public.pension_requests (organisation_id, status);
create index if not exists idx_pension_requests_employee
  on public.pension_requests (employee_id);

create index if not exists idx_ewa_requests_org_status
  on public.ewa_requests (organisation_id, status);
create index if not exists idx_ewa_requests_employee
  on public.ewa_requests (employee_id);

create index if not exists idx_payroll_changes_org_effective
  on public.payroll_changes (organisation_id, effective_date);
create index if not exists idx_payroll_changes_employee
  on public.payroll_changes (employee_id);
create index if not exists idx_payroll_changes_included
  on public.payroll_changes (organisation_id)
  where included_in_report_at is null;

create index if not exists idx_pension_provider_reports_org_period
  on public.pension_provider_reports (organisation_id, report_period);

create index if not exists idx_notifications_user_unread
  on public.notifications (user_id, created_at desc)
  where read_at is null;
create index if not exists idx_notifications_employee
  on public.notifications (employee_id);

-- ─────────────────────────────────────────────────────────────
-- PART 4 — RLS
-- ─────────────────────────────────────────────────────────────

alter table public.pension_requests enable row level security;
drop policy if exists "pension_requests: org members read" on public.pension_requests;
create policy "pension_requests: org members read" on public.pension_requests
  for select using (organisation_id = get_organisation_id());
drop policy if exists "pension_requests: org members insert" on public.pension_requests;
create policy "pension_requests: org members insert" on public.pension_requests
  for insert with check (organisation_id = get_organisation_id());
drop policy if exists "pension_requests: org members update" on public.pension_requests;
create policy "pension_requests: org members update" on public.pension_requests
  for update using (organisation_id = get_organisation_id());
drop policy if exists "pension_requests: service role all" on public.pension_requests;
create policy "pension_requests: service role all" on public.pension_requests
  for all using (auth.role() = 'service_role');

alter table public.ewa_requests enable row level security;
drop policy if exists "ewa_requests: org members read" on public.ewa_requests;
create policy "ewa_requests: org members read" on public.ewa_requests
  for select using (organisation_id = get_organisation_id());
drop policy if exists "ewa_requests: org members insert" on public.ewa_requests;
create policy "ewa_requests: org members insert" on public.ewa_requests
  for insert with check (organisation_id = get_organisation_id());
drop policy if exists "ewa_requests: org members update" on public.ewa_requests;
create policy "ewa_requests: org members update" on public.ewa_requests
  for update using (organisation_id = get_organisation_id());
drop policy if exists "ewa_requests: service role all" on public.ewa_requests;
create policy "ewa_requests: service role all" on public.ewa_requests
  for all using (auth.role() = 'service_role');

alter table public.payroll_changes enable row level security;
drop policy if exists "payroll_changes: org members read" on public.payroll_changes;
create policy "payroll_changes: org members read" on public.payroll_changes
  for select using (organisation_id = get_organisation_id());
drop policy if exists "payroll_changes: org members insert" on public.payroll_changes;
create policy "payroll_changes: org members insert" on public.payroll_changes
  for insert with check (organisation_id = get_organisation_id());
drop policy if exists "payroll_changes: org members update" on public.payroll_changes;
create policy "payroll_changes: org members update" on public.payroll_changes
  for update using (organisation_id = get_organisation_id());
drop policy if exists "payroll_changes: service role all" on public.payroll_changes;
create policy "payroll_changes: service role all" on public.payroll_changes
  for all using (auth.role() = 'service_role');

alter table public.pension_provider_reports enable row level security;
drop policy if exists "pension_provider_reports: org members read" on public.pension_provider_reports;
create policy "pension_provider_reports: org members read" on public.pension_provider_reports
  for select using (organisation_id = get_organisation_id());
drop policy if exists "pension_provider_reports: org members insert" on public.pension_provider_reports;
create policy "pension_provider_reports: org members insert" on public.pension_provider_reports
  for insert with check (organisation_id = get_organisation_id());
drop policy if exists "pension_provider_reports: service role all" on public.pension_provider_reports;
create policy "pension_provider_reports: service role all" on public.pension_provider_reports
  for all using (auth.role() = 'service_role');

alter table public.notifications enable row level security;
drop policy if exists "notifications: own read" on public.notifications;
create policy "notifications: own read" on public.notifications
  for select using (
    user_id = auth.uid() or organisation_id = get_organisation_id()
  );
drop policy if exists "notifications: own update" on public.notifications;
create policy "notifications: own update" on public.notifications
  for update using (user_id = auth.uid());
drop policy if exists "notifications: service role all" on public.notifications;
create policy "notifications: service role all" on public.notifications
  for all using (auth.role() = 'service_role');
