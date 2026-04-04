/**
 * Benchmarking utilities — compare org metrics against Paply network data.
 * Imported by: WorkforceClient, SalaryBenchmarking, benchmarking page.
 */

// ── Types ──────────────────────────────────────────────────────────────────

export type HeadcountBand = '1-10' | '11-25' | '26-50' | '51-100' | '101-250';

export interface BenchmarkContribution {
  industry: string;
  region: string;
  headcount_band: HeadcountBand | null;
  avg_salary: number | null;
  turnover_rate: number | null;
  avg_tenure_months: number | null;
  voluntary_turnover_rate: number | null;
  happiness_score: number | null;
  ni_saving_per_employee: number | null;
  created_at: string;
}

export interface BenchmarkStats {
  median: number;
  min: number;
  max: number;
  count: number;
  /** true = Paply network data; false = ONS/industry fallback */
  isNetwork: boolean;
}

export interface BenchmarkComparison {
  metric: string;
  yourValue: number;
  benchmark: BenchmarkStats;
  unit: 'currency' | 'percent' | 'months';
  /** Lower is better (e.g. turnover rate) */
  lowerIsBetter: boolean;
  isBetter: boolean;
  deltaLabel: string;
}

// ── ONS / industry fallback benchmarks ────────────────────────────────────
// Sourced from CIPD 2024 Resourcing & Talent Planning report.
// Used when fewer than 3 Paply contributors exist for a segment.

const ONS_TURNOVER: Record<string, number> = {
  professional: 15, hospitality: 74, tech: 18, construction: 22,
  retail: 57, healthcare: 31, education: 14, logistics: 48,
  beauty: 65, recruitment: 35, accountancy: 17, creative: 24,
};

const ONS_TENURE_MONTHS: Record<string, number> = {
  professional: 48, hospitality: 14, tech: 30, construction: 36,
  retail: 22, healthcare: 42, education: 72, logistics: 24,
  beauty: 18, recruitment: 28, accountancy: 54, creative: 32,
};

// ── Helpers ────────────────────────────────────────────────────────────────

export function getHeadcountBand(headcount: number): HeadcountBand {
  if (headcount <= 10) return '1-10';
  if (headcount <= 25) return '11-25';
  if (headcount <= 50) return '26-50';
  if (headcount <= 100) return '51-100';
  return '101-250';
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function buildStats(values: number[]): Omit<BenchmarkStats, 'isNetwork'> {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    median: median(values),
    min: sorted[0],
    max: sorted[sorted.length - 1],
    count: values.length,
  };
}

const MIN_CONTRIBUTORS = 3;

// ── buildBenchmarkComparisons ──────────────────────────────────────────────

/**
 * Build comparison rows for the "How you compare" section.
 * Uses Paply network data when ≥ 3 contributors; falls back to ONS.
 */
export function buildBenchmarkComparisons(
  contributions: BenchmarkContribution[],
  yourAvgSalary: number,
  yourTurnoverRate: number,
  yourAvgTenureMonths: number,
  industry: string,
  headcountBand: HeadcountBand,
): BenchmarkComparison[] {
  const relevant = contributions.filter(
    (c) => c.industry === industry && c.headcount_band === headcountBand,
  );
  const hasEnough = relevant.length >= MIN_CONTRIBUTORS;

  // ── Turnover rate ──
  const turnoverBenchmark: BenchmarkStats = hasEnough
    ? { ...buildStats(relevant.map((c) => c.turnover_rate ?? 0).filter((v) => v > 0)), isNetwork: true }
    : { median: ONS_TURNOVER[industry] ?? 20, min: 0, max: 100, count: 0, isNetwork: false };

  const turnoverDelta = yourTurnoverRate - turnoverBenchmark.median;

  // ── Average salary ──
  const salaryValues = relevant.map((c) => c.avg_salary ?? 0).filter((v) => v > 0);
  const hasSalaryData = salaryValues.length >= MIN_CONTRIBUTORS;
  const salaryBenchmark: BenchmarkStats | null = hasSalaryData
    ? { ...buildStats(salaryValues), isNetwork: true }
    : null; // No ONS salary fallback — too variable

  // ── Average tenure ──
  const tenureValues = relevant.map((c) => c.avg_tenure_months ?? 0).filter((v) => v > 0);
  const hasTenureData = tenureValues.length >= MIN_CONTRIBUTORS;
  const tenureBenchmark: BenchmarkStats = hasTenureData
    ? { ...buildStats(tenureValues), isNetwork: true }
    : { median: ONS_TENURE_MONTHS[industry] ?? 36, min: 0, max: 120, count: 0, isNetwork: false };

  const tenureDelta = yourAvgTenureMonths - tenureBenchmark.median;

  const comparisons: BenchmarkComparison[] = [
    {
      metric: 'Turnover rate',
      yourValue: yourTurnoverRate,
      benchmark: turnoverBenchmark,
      unit: 'percent',
      lowerIsBetter: true,
      isBetter: turnoverDelta < 0,
      deltaLabel: Math.abs(turnoverDelta) < 1
        ? 'On par with market'
        : turnoverDelta < 0
        ? `${Math.abs(turnoverDelta).toFixed(1)}pp below (better)`
        : `${turnoverDelta.toFixed(1)}pp above market`,
    },
    {
      metric: 'Average tenure',
      yourValue: yourAvgTenureMonths,
      benchmark: tenureBenchmark,
      unit: 'months',
      lowerIsBetter: false,
      isBetter: tenureDelta > 0,
      deltaLabel: Math.abs(tenureDelta) < 2
        ? 'On par with market'
        : tenureDelta > 0
        ? `${Math.round(tenureDelta)} months above (better)`
        : `${Math.round(Math.abs(tenureDelta))} months below market`,
    },
  ];

  if (salaryBenchmark) {
    const salaryDelta = yourAvgSalary - salaryBenchmark.median;
    comparisons.unshift({
      metric: 'Average salary',
      yourValue: yourAvgSalary,
      benchmark: salaryBenchmark,
      unit: 'currency',
      lowerIsBetter: false,
      isBetter: salaryDelta > 0,
      deltaLabel: Math.abs(salaryDelta) < 500
        ? 'On par with network'
        : salaryDelta > 0
        ? `£${Math.round(salaryDelta).toLocaleString('en-GB')} above network`
        : `£${Math.round(Math.abs(salaryDelta)).toLocaleString('en-GB')} below network`,
    });
  }

  return comparisons;
}

// ── getNetworkSalaryForDept ────────────────────────────────────────────────

/**
 * Returns the network median salary for a given industry/band.
 * Used by SalaryBenchmarking to show a "Paply network" column.
 * Note: contributions are industry-level (not per-department), so this
 * returns the overall industry median which departments are compared against.
 */
export function getNetworkSalaryMedian(
  contributions: BenchmarkContribution[],
  industry: string,
  headcountBand: HeadcountBand,
): { median: number; count: number } | null {
  const relevant = contributions.filter(
    (c) => c.industry === industry && c.headcount_band === headcountBand,
  );
  const values = relevant.map((c) => c.avg_salary ?? 0).filter((v) => v > 0);
  if (values.length < MIN_CONTRIBUTORS) return null;
  return { median: median(values), count: relevant.length };
}
