-- Employee invite tracking
alter table employees
  add column if not exists auth_user_id uuid references auth.users(id),
  add column if not exists invite_status text not null default 'not_invited';
-- invite_status: not_invited | invited | active

create table if not exists employee_invites (
  id          uuid        primary key default gen_random_uuid(),
  employee_id uuid        not null references employees(id) on delete cascade,
  organisation_id uuid   not null references organisations(id) on delete cascade,
  token       text        not null unique,
  expires_at  timestamptz not null,
  accepted_at timestamptz,
  created_at  timestamptz not null default now()
);

alter table employee_invites enable row level security;
create policy "employee_invites: service role full access"
  on employee_invites for all using (auth.role() = 'service_role');

-- Allow employees to read their own portal data
create policy "employees: own row readable by auth_user"
  on employees for select
  using (auth_user_id = auth.uid());
