/**
 * UK National Minimum Wage / National Living Wage compliance helpers.
 *
 * Rates below are the April 2025 UK rates, valid until April 2026.
 * When HMRC announces the April 2026 rates, update NMW_RATES.effective_to
 * on the current entry and add a new entry. Consumers always read via
 * getCurrentNmwRates() which picks the correct set for today.
 *
 * Rules encoded here:
 * - Salary sacrifice amounts ARE excluded from notional pay for NMW
 *   purposes (you can't sacrifice below the wage floor).
 * - EWA deductions are advances, not deductions from wages, so
 *   strictly speaking they don't breach NMW — but they reduce
 *   take-home and we warn the employer anyway.
 * - Rate bands: 21+, 18-20, 16-17, apprentice. Apprentice rate
 *   applies to apprentices under 19, or over 19 in first year.
 */

export interface NmwRates {
  effective_from: string; // YYYY-MM-DD
  effective_to: string | null;
  rate_21_and_over: number;
  rate_18_to_20: number;
  rate_16_to_17: number;
  rate_apprentice: number;
}

const NMW_RATES: NmwRates[] = [
  {
    effective_from: "2026-04-01",
    effective_to: null,
    rate_21_and_over: 12.71,
    rate_18_to_20: 10.85,
    rate_16_to_17: 8.0,
    rate_apprentice: 8.0,
  },
  {
    effective_from: "2025-04-01",
    effective_to: "2026-04-01",
    rate_21_and_over: 12.21,
    rate_18_to_20: 10.0,
    rate_16_to_17: 7.55,
    rate_apprentice: 7.55,
  },
];

export function getCurrentNmwRates(today: Date = new Date()): NmwRates {
  const iso = today.toISOString().slice(0, 10);
  const match = NMW_RATES.find(
    (r) => r.effective_from <= iso && (!r.effective_to || r.effective_to > iso)
  );
  return match ?? NMW_RATES[NMW_RATES.length - 1];
}

// ─────────────────────────────────────────────────────────────
// Rate band selection
// ─────────────────────────────────────────────────────────────

export type NmwBand = "21_and_over" | "18_to_20" | "16_to_17" | "apprentice";

export interface EmployeeWageContext {
  gross_annual: number;
  hours_per_week: number;
  date_of_birth: string | null;
  is_apprentice: boolean;
}

export function ageYearsOn(date: string | Date, dob: string | null): number | null {
  if (!dob) return null;
  const target = typeof date === "string" ? new Date(date) : date;
  const birth = new Date(dob);
  let age = target.getFullYear() - birth.getFullYear();
  const monthDiff = target.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && target.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

export function getBandForEmployee(
  emp: EmployeeWageContext,
  today: Date = new Date()
): NmwBand {
  const age = ageYearsOn(today, emp.date_of_birth);

  // Apprentice rate: under 19, or over 19 in first year of apprenticeship.
  // We don't track apprenticeship start date, so if is_apprentice is set we
  // use the apprentice rate unconditionally — the admin is responsible for
  // switching it off when the apprentice becomes eligible for the adult rate.
  if (emp.is_apprentice) return "apprentice";

  if (age === null || age >= 21) return "21_and_over";
  if (age >= 18) return "18_to_20";
  return "16_to_17";
}

export function getApplicableHourlyRate(
  emp: EmployeeWageContext,
  today: Date = new Date()
): number {
  const rates = getCurrentNmwRates(today);
  const band = getBandForEmployee(emp, today);
  switch (band) {
    case "21_and_over":
      return rates.rate_21_and_over;
    case "18_to_20":
      return rates.rate_18_to_20;
    case "16_to_17":
      return rates.rate_16_to_17;
    case "apprentice":
      return rates.rate_apprentice;
  }
}

// ─────────────────────────────────────────────────────────────
// Effective hourly calculations
// ─────────────────────────────────────────────────────────────

/**
 * Number of working hours per year assumed by the NMW calculation.
 * 52 × hours_per_week — no holiday adjustment.
 */
export function hoursPerYear(hoursPerWeek: number): number {
  return hoursPerWeek * 52;
}

/**
 * Notional hourly rate that counts for NMW purposes AFTER a salary sacrifice.
 *
 * (gross - salary_sacrificed_amount) / hours_per_year
 */
export function notionalHourlyAfterSacrifice(
  grossAnnual: number,
  salarySacrificePct: number,
  hoursPerWeek: number
): number {
  const sacrificed = (grossAnnual * salarySacrificePct) / 100;
  const remaining = grossAnnual - sacrificed;
  return remaining / hoursPerYear(hoursPerWeek);
}

/**
 * Effective hourly "take home" rate after an EWA deduction in a single
 * monthly pay period. Used to warn employers that EWA could reduce a
 * payslip below the notional NMW floor.
 */
export function effectiveMonthlyHourlyAfterEwa(
  grossAnnual: number,
  hoursPerWeek: number,
  ewaDeduction: number
): number {
  const monthlyGross = grossAnnual / 12;
  const monthlyHours = hoursPerWeek * (52 / 12);
  return (monthlyGross - ewaDeduction) / monthlyHours;
}

// ─────────────────────────────────────────────────────────────
// Compliance checks
// ─────────────────────────────────────────────────────────────

export interface NmwCheckResult {
  compliant: boolean;
  applicable_rate: number;
  effective_hourly: number;
  shortfall_per_hour: number;
  band: NmwBand;
  message: string;
}

/**
 * Checks whether a pension salary sacrifice would take notional pay
 * below the applicable NMW rate. Only call this when `use_salary_sacrifice`
 * is true — standard pension contributions don't count against NMW.
 */
export function checkPensionSalarySacrifice(
  emp: EmployeeWageContext,
  new_pct: number,
  today: Date = new Date()
): NmwCheckResult {
  const applicable = getApplicableHourlyRate(emp, today);
  const effective = notionalHourlyAfterSacrifice(
    emp.gross_annual,
    new_pct,
    emp.hours_per_week
  );
  const shortfall = Math.max(0, applicable - effective);
  const compliant = effective >= applicable;
  const band = getBandForEmployee(emp, today);

  return {
    compliant,
    applicable_rate: Number(applicable.toFixed(2)),
    effective_hourly: Number(effective.toFixed(2)),
    shortfall_per_hour: Number(shortfall.toFixed(2)),
    band,
    message: compliant
      ? `OK — notional hourly £${effective.toFixed(2)} is at or above the £${applicable.toFixed(2)} floor.`
      : `Salary sacrifice at ${new_pct}% would take notional pay to £${effective.toFixed(2)}/hr, which is £${shortfall.toFixed(2)} below the £${applicable.toFixed(2)} NMW floor.`,
  };
}

/**
 * Warns whether an EWA deduction would take take-home pay below the
 * notional NMW floor for this pay period. Not a strict NMW breach
 * (EWA is an advance), but a practical affordability warning.
 */
export function checkEwaDeduction(
  emp: EmployeeWageContext,
  ewa_amount: number,
  today: Date = new Date()
): NmwCheckResult {
  const applicable = getApplicableHourlyRate(emp, today);
  const effective = effectiveMonthlyHourlyAfterEwa(
    emp.gross_annual,
    emp.hours_per_week,
    ewa_amount
  );
  const shortfall = Math.max(0, applicable - effective);
  const compliant = effective >= applicable;
  const band = getBandForEmployee(emp, today);

  return {
    compliant,
    applicable_rate: Number(applicable.toFixed(2)),
    effective_hourly: Number(effective.toFixed(2)),
    shortfall_per_hour: Number(shortfall.toFixed(2)),
    band,
    message: compliant
      ? `OK — take-home rate £${effective.toFixed(2)}/hr stays above the £${applicable.toFixed(2)} floor.`
      : `This EWA withdrawal would drop take-home to £${effective.toFixed(2)}/hr for this period — £${shortfall.toFixed(2)} below the £${applicable.toFixed(2)} NMW floor.`,
  };
}
