// Shared people cost calculation utility — single source of truth for all formulas.
// Imported by: landing page calculator, /workforce employer intelligence, /reports ROI section.

export interface IndustryBaseline {
  turnover: number; // % annual turnover
  ctr: number;      // cost-to-replace as salary multiple
  tti: number;      // avg time-to-hire days
  cph: number;      // avg cost per hire £
}

export const INDUSTRY_BASELINES: Record<string, IndustryBaseline> = {
  professional: { turnover: 15, ctr: 0.7,  tti: 38, cph: 4200 },
  hospitality:  { turnover: 74, ctr: 0.4,  tti: 21, cph: 1800 },
  tech:         { turnover: 18, ctr: 0.9,  tti: 45, cph: 6800 },
  construction: { turnover: 22, ctr: 0.5,  tti: 32, cph: 3100 },
  retail:       { turnover: 57, ctr: 0.35, tti: 18, cph: 1400 },
  healthcare:   { turnover: 31, ctr: 0.6,  tti: 52, cph: 3800 },
  education:    { turnover: 14, ctr: 0.55, tti: 44, cph: 2900 },
  logistics:    { turnover: 48, ctr: 0.4,  tti: 22, cph: 1900 },
  beauty:       { turnover: 65, ctr: 0.38, tti: 16, cph: 1200 },
  recruitment:  { turnover: 35, ctr: 0.75, tti: 28, cph: 3500 },
  accountancy:  { turnover: 17, ctr: 0.72, tti: 40, cph: 4500 },
  creative:     { turnover: 24, ctr: 0.8,  tti: 35, cph: 3900 },
};

export const REGION_MULTIPLIERS: Record<string, number> = {
  london: 1.25, southeast: 1.1, midlands: 1.0,
  northwest: 1.0, northeast: 0.92, scotland: 0.95, wales: 0.90,
};

export const INDUSTRIES = [
  { value: 'professional', label: 'Professional Services' },
  { value: 'hospitality',  label: 'Hospitality & Food' },
  { value: 'tech',         label: 'Tech & Software' },
  { value: 'construction', label: 'Construction' },
  { value: 'retail',       label: 'Retail' },
  { value: 'healthcare',   label: 'Healthcare' },
  { value: 'education',    label: 'Education' },
  { value: 'logistics',    label: 'Logistics & Transport' },
  { value: 'beauty',       label: 'Hair, Beauty & Fitness' },
  { value: 'recruitment',  label: 'Recruitment' },
  { value: 'accountancy',  label: 'Accountancy' },
  { value: 'creative',     label: 'Creative & Media' },
];

export const REGIONS = [
  { value: 'london',    label: 'London' },
  { value: 'southeast', label: 'South East' },
  { value: 'midlands',  label: 'Midlands' },
  { value: 'northwest', label: 'North West' },
  { value: 'northeast', label: 'North East' },
  { value: 'scotland',  label: 'Scotland' },
  { value: 'wales',     label: 'Wales' },
];

export interface CalcInputs {
  industry: string;
  region: string;
  headcount: number;
  avgSalary: number;
}

export interface CalcResult {
  adjustedSalary: number;
  totalSalary: number;
  employerNIPerEmployee: number;
  totalNI: number;
  pension: number;
  totalPeopleCost: number;
  turnoverRate: number;
  leavers: number;
  turnoverCost: number;
  niSavingOpportunity: number;
  costToReplaceOne: number;
  baseline: IndustryBaseline;
}

export function calcPeopleCost(inputs: CalcInputs): CalcResult {
  const baseline = INDUSTRY_BASELINES[inputs.industry] ?? INDUSTRY_BASELINES.professional;
  const regionMult = REGION_MULTIPLIERS[inputs.region] ?? 1.0;

  const adjustedSalary = inputs.avgSalary * regionMult;
  const totalSalary = inputs.headcount * adjustedSalary;
  const employerNIPerEmployee = Math.max(0, (adjustedSalary - 5000) * 0.15);
  const totalNI = inputs.headcount * employerNIPerEmployee;
  const pension = totalSalary * 0.03;
  const totalPeopleCost = totalSalary + totalNI + pension;

  const turnoverRate = baseline.turnover;
  const leavers = inputs.headcount * (turnoverRate / 100);
  const turnoverCost = leavers * (adjustedSalary * baseline.ctr);

  const niSavingOpportunity = inputs.headcount * 0.3 * 3000 * 0.15;
  const costToReplaceOne = adjustedSalary * baseline.ctr;

  return {
    adjustedSalary, totalSalary, employerNIPerEmployee, totalNI, pension, totalPeopleCost,
    turnoverRate, leavers, turnoverCost, niSavingOpportunity, costToReplaceOne, baseline,
  };
}

export function fmtGBP(n: number): string {
  return '£' + Math.round(n).toLocaleString('en-GB');
}

/** Map an industry label string (e.g. "Tech & Software") to its value key */
export function industryLabelToValue(label: string): string {
  return INDUSTRIES.find((i) => i.label === label)?.value ?? 'professional';
}

/** Map an industry value key to its display label */
export function industryValueToLabel(value: string): string {
  return INDUSTRIES.find((i) => i.value === value)?.label ?? 'Professional Services';
}
