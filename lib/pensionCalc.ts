/**
 * UK pension projection and NI savings calculations.
 *
 * All monetary values are annual unless noted. Growth rates are
 * nominal (not inflation-adjusted) — 5% default matches the
 * FCA's "moderate" projection rate for workplace pensions.
 */

/**
 * Estimates the current pot value based on contributions since
 * start date, compounded monthly at the given growth rate.
 * Useful when the employee hasn't entered a real pot value.
 */
export function estimatedPot(
  monthlySalary: number,
  employeePct: number,
  employerPct: number,
  startDate: Date | string,
  growthRate = 0.05
): number {
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  const now = new Date();
  const months = Math.max(
    0,
    (now.getFullYear() - start.getFullYear()) * 12 +
      (now.getMonth() - start.getMonth())
  );
  if (months === 0) return 0;

  const monthlyContrib =
    monthlySalary * ((employeePct + employerPct) / 100);
  const monthlyRate = growthRate / 12;

  // Future value of an annuity (monthly contributions + compound growth)
  if (monthlyRate === 0) return monthlyContrib * months;
  return (
    monthlyContrib *
    ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
  );
}

/**
 * Projects what the pension pot could be worth at retirement,
 * given current pot + ongoing monthly contributions + growth.
 */
export function projectedPotAtRetirement(
  currentPot: number,
  monthlySalary: number,
  employeePct: number,
  employerPct: number,
  currentAge: number,
  retirementAge = 67,
  growthRate = 0.05
): number {
  const yearsToRetirement = Math.max(0, retirementAge - currentAge);
  const monthsToRetirement = yearsToRetirement * 12;
  if (monthsToRetirement === 0) return currentPot;

  const monthlyContrib =
    monthlySalary * ((employeePct + employerPct) / 100);
  const monthlyRate = growthRate / 12;

  // Grow the existing pot
  const grownPot = currentPot * Math.pow(1 + monthlyRate, monthsToRetirement);

  // Future value of ongoing contributions
  const futureContribs =
    monthlyRate === 0
      ? monthlyContrib * monthsToRetirement
      : monthlyContrib *
        ((Math.pow(1 + monthlyRate, monthsToRetirement) - 1) / monthlyRate);

  return grownPot + futureContribs;
}

/**
 * Builds three scenarios for the pension projection page:
 * current %, current +2%, current +5%.
 */
export function pensionScenarios(
  currentPot: number,
  monthlySalary: number,
  employeePct: number,
  employerPct: number,
  currentAge: number,
  retirementAge = 67,
  growthRate = 0.05
): {
  label: string;
  employeePct: number;
  monthlyContrib: number;
  potAtRetirement: number;
  takeHomeImpact: number;
}[] {
  const scenarios = [
    { label: "Current", pct: employeePct },
    { label: "+2%", pct: employeePct + 2 },
    { label: "+5%", pct: employeePct + 5 },
  ];

  return scenarios.map((s) => {
    const monthlyContrib = monthlySalary * ((s.pct + employerPct) / 100);
    const potAtRetirement = projectedPotAtRetirement(
      currentPot,
      monthlySalary,
      s.pct,
      employerPct,
      currentAge,
      retirementAge,
      growthRate
    );
    // Take-home impact = extra employee contribution vs current
    const extraMonthly =
      monthlySalary * ((s.pct - employeePct) / 100);

    return {
      label: s.label,
      employeePct: s.pct,
      monthlyContrib: Number(monthlyContrib.toFixed(2)),
      potAtRetirement: Number(potAtRetirement.toFixed(2)),
      takeHomeImpact: Number((-extraMonthly).toFixed(2)),
    };
  });
}

// ─────────────────────────────────────────────────────────────
// NI calculations
// ─────────────────────────────────────────────────────────────

/**
 * Employer NI: 13.8% above the secondary threshold (£5,000/year
 * from April 2025). Returns annual employer NI cost.
 */
export function calculateEmployerNI(annualSalary: number): number {
  const threshold = 5000;
  return Math.max(0, (annualSalary - threshold) * 0.138);
}

/**
 * Employer NI saving from salary sacrifice: the sacrificed pension
 * contribution reduces the gross salary, saving 13.8% of that amount.
 */
export function calculateSalarySacrificeNISaving(
  monthlyPensionContribution: number
): number {
  return Number((monthlyPensionContribution * 0.138).toFixed(2));
}

/**
 * Employee NI saving from salary sacrifice: the sacrificed amount
 * is no longer subject to employee NI (8% above £12,570 primary
 * threshold / 12).
 */
export function calculateEmployeeSalarySacrificeNISaving(
  monthlyPensionContribution: number
): number {
  return Number((monthlyPensionContribution * 0.08).toFixed(2));
}

/**
 * Age in whole years from a date of birth. Returns null if DOB
 * is not provided.
 */
export function ageFromDob(dob: string | Date | null): number | null {
  if (!dob) return null;
  const birth = typeof dob === "string" ? new Date(dob) : dob;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}
