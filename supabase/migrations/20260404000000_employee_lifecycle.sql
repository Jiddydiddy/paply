-- ============================================================
-- Employee lifecycle tracking system
-- Run in Supabase SQL editor or via Supabase CLI migrations
-- ============================================================

-- ── 1. Extend employees table ────────────────────────────────

ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive', 'on_leave', 'probation'));

ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS end_date date;

ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS departure_reason text
    CHECK (departure_reason IN ('resigned', 'dismissed', 'redundancy', 'end_of_contract', 'retired', 'other'));

CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_org_status ON employees(organisation_id, status);

-- ── 2. employee_lifecycle_events ────────────────────────────

CREATE TABLE IF NOT EXISTS employee_lifecycle_events (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id  uuid        NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  employee_id      uuid        NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  event_type       text        NOT NULL
    CHECK (event_type IN (
      'hired', 'activated', 'deactivated', 'reactivated',
      'promoted', 'salary_change', 'department_change',
      'leave_started', 'leave_ended'
    )),
  event_date       date        NOT NULL DEFAULT current_date,
  departure_reason text,
  previous_value   jsonb,
  new_value        jsonb,
  notes            text,
  created_by       uuid,
  created_at       timestamptz DEFAULT now()
);

ALTER TABLE employee_lifecycle_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "org members can view own lifecycle events"
  ON employee_lifecycle_events FOR SELECT
  USING (
    organisation_id = (auth.jwt() -> 'app_metadata' ->> 'organisation_id')::uuid
  );

CREATE POLICY "org members can insert own lifecycle events"
  ON employee_lifecycle_events FOR INSERT
  WITH CHECK (
    organisation_id = (auth.jwt() -> 'app_metadata' ->> 'organisation_id')::uuid
  );

CREATE INDEX IF NOT EXISTS idx_lifecycle_org_date
  ON employee_lifecycle_events(organisation_id, event_date DESC);

CREATE INDEX IF NOT EXISTS idx_lifecycle_employee
  ON employee_lifecycle_events(employee_id);

CREATE INDEX IF NOT EXISTS idx_lifecycle_event_type
  ON employee_lifecycle_events(event_type);

-- ── 3. Trigger: auto-log lifecycle events ────────────────────

CREATE OR REPLACE FUNCTION log_employee_lifecycle_event()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO employee_lifecycle_events (
      organisation_id, employee_id, event_type, event_date,
      new_value, created_by
    ) VALUES (
      NEW.organisation_id,
      NEW.id,
      'hired',
      NEW.start_date,
      jsonb_build_object('gross_salary', NEW.gross_salary, 'department', NEW.department),
      auth.uid()
    );

  ELSIF TG_OP = 'UPDATE' THEN
    -- Status change takes priority
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NEW.status = 'inactive' THEN
        INSERT INTO employee_lifecycle_events (
          organisation_id, employee_id, event_type, event_date,
          departure_reason, previous_value, new_value, created_by
        ) VALUES (
          NEW.organisation_id, NEW.id, 'deactivated',
          COALESCE(NEW.end_date, current_date),
          NEW.departure_reason,
          jsonb_build_object('status', OLD.status),
          jsonb_build_object('status', NEW.status, 'departure_reason', NEW.departure_reason),
          auth.uid()
        );
      ELSIF NEW.status = 'active' AND OLD.status = 'inactive' THEN
        INSERT INTO employee_lifecycle_events (
          organisation_id, employee_id, event_type, event_date,
          previous_value, new_value, created_by
        ) VALUES (
          NEW.organisation_id, NEW.id, 'reactivated', current_date,
          jsonb_build_object('status', OLD.status),
          jsonb_build_object('status', NEW.status),
          auth.uid()
        );
      ELSE
        INSERT INTO employee_lifecycle_events (
          organisation_id, employee_id, event_type, event_date,
          previous_value, new_value, created_by
        ) VALUES (
          NEW.organisation_id, NEW.id, 'activated', current_date,
          jsonb_build_object('status', OLD.status),
          jsonb_build_object('status', NEW.status),
          auth.uid()
        );
      END IF;

    -- Salary change (only when status isn't also changing)
    ELSIF NEW.gross_salary IS DISTINCT FROM OLD.gross_salary THEN
      INSERT INTO employee_lifecycle_events (
        organisation_id, employee_id, event_type, event_date,
        previous_value, new_value, created_by
      ) VALUES (
        NEW.organisation_id, NEW.id, 'salary_change', current_date,
        jsonb_build_object('gross_salary', OLD.gross_salary),
        jsonb_build_object('gross_salary', NEW.gross_salary),
        auth.uid()
      );

    -- Department change
    ELSIF NEW.department IS DISTINCT FROM OLD.department THEN
      INSERT INTO employee_lifecycle_events (
        organisation_id, employee_id, event_type, event_date,
        previous_value, new_value, created_by
      ) VALUES (
        NEW.organisation_id, NEW.id, 'department_change', current_date,
        jsonb_build_object('department', OLD.department),
        jsonb_build_object('department', NEW.department),
        auth.uid()
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_employee_lifecycle ON employees;
CREATE TRIGGER trigger_employee_lifecycle
  AFTER INSERT OR UPDATE ON employees
  FOR EACH ROW EXECUTE FUNCTION log_employee_lifecycle_event();

-- ── 4. benchmark_contributions ───────────────────────────────
-- Zero PII. One row per org per month (no org identifiers stored).
-- Minimum 5 employees required before contributing.

CREATE TABLE IF NOT EXISTS benchmark_contributions (
  id                          uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  industry                    text    NOT NULL,
  region                      text    NOT NULL,
  headcount_band              text    CHECK (headcount_band IN ('1-10', '11-25', '26-50', '51-100', '101-250')),
  avg_salary                  numeric,
  turnover_rate               numeric, -- % actual annualised
  avg_tenure_months           numeric,
  voluntary_turnover_rate     numeric,
  time_to_hire_days           numeric,
  happiness_score             numeric,
  ni_saving_per_employee      numeric,
  salary_sacrifice_participation numeric,
  actual_leavers              integer NOT NULL DEFAULT 0,
  actual_hires                integer NOT NULL DEFAULT 0,
  period_start                date,
  period_end                  date,
  created_at                  timestamptz DEFAULT now()
);

ALTER TABLE benchmark_contributions ENABLE ROW LEVEL SECURITY;

-- Any authenticated user can read (anonymous aggregate data, no PII)
CREATE POLICY "authenticated users can read benchmarks"
  ON benchmark_contributions FOR SELECT
  TO authenticated
  USING (true);

-- Only service role can insert (via Edge Function)
-- (no INSERT policy = blocked for regular users)

CREATE INDEX IF NOT EXISTS idx_benchmark_industry_band
  ON benchmark_contributions(industry, headcount_band);

CREATE INDEX IF NOT EXISTS idx_benchmark_created
  ON benchmark_contributions(created_at DESC);

-- ── 5. benchmark_cache ────────────────────────────────────────
-- Pre-computed medians, refreshed daily by monthly-snapshot Edge Function.

CREATE TABLE IF NOT EXISTS benchmark_cache (
  id                   uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  industry             text    NOT NULL,
  headcount_band       text    NOT NULL,
  avg_salary_median    numeric,
  turnover_rate_median numeric,
  tenure_median        numeric,
  contributor_count    integer NOT NULL DEFAULT 0,
  computed_at          timestamptz DEFAULT now()
);

ALTER TABLE benchmark_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "authenticated users can read cache"
  ON benchmark_cache FOR SELECT
  TO authenticated
  USING (true);

CREATE UNIQUE INDEX IF NOT EXISTS idx_benchmark_cache_unique
  ON benchmark_cache(industry, headcount_band);
