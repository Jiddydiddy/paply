/**
 * Retention & growth metric utilities.
 * All functions are pure — they accept data arrays and return computed values.
 * Imported by: WorkforceClient, ReportsClient, monthly-snapshot Edge Function.
 */

// ── Types ──────────────────────────────────────────────────────────────────

export interface LifecycleEvent {
  id: string;
  employee_id: string;
  event_type: string;
  event_date: string;
  departure_reason: string | null;
  department: string | null;
  gross_salary?: number | null;
  previous_value?: Record<string, unknown> | null;
  new_value?: Record<string, unknown> | null;
  notes?: string | null;
}

export interface EmployeeForMetrics {
  id: string;
  department: string | null;
  start_date: string;
  gross_salary: number;
  status: string;
}

export interface RetentionMetrics {
  openingHeadcount: number;
  closingHeadcount: number;
  leavers: number;
  hires: number;
  turnoverRate: number;
  retentionRate: number;
  growthRate: number;
  voluntaryLeavers: number;
  involuntaryLeavers: number;
  voluntaryTurnoverRate: number;
  avgTenureMonths: number;
  /** true = derived from real lifecycle events; false = industry estimate */
  isReal: boolean;
  eventCount: number;
}

export interface GrowthMetrics {
  netHeadcountChange: number;
  hiresLast30Days: number;
  hiresLast90Days: number;
  departuresLast30Days: number;
  departuresLast90Days: number;
  fastestGrowingDept: string | null;
  highestLeaveRateDept: string | null;
}

export interface CohortData {
  cohortMonth: string; // 'YYYY-MM'
  cohortLabel: string; // 'Q2 2025'
  hires: number;
  stillActive: number;
  retentionRate: number;
}

export interface FlightRisk {
  department: string;
  headcount: number;
  avgTenureMonths: number;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  signals: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function monthsAgo(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d.toISOString().slice(0, 10);
}

function toQuarterLabel(yyyymm: string): string {
  const [year, month] = yyyymm.split('-').map(Number);
  const q = Math.ceil(month / 3);
  return `Q${q} ${year}`;
}

function tenureMonths(startDate: string): number {
  const now = new Date();
  const start = new Date(startDate);
  return Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44)));
}

// ── calculateRetentionMetrics ──────────────────────────────────────────────

/**
 * Calculate retention & turnover metrics from lifecycle events.
 * Falls back to industry baseline estimates when no events exist.
 */
export function calculateRetentionMetrics(
  events: LifecycleEvent[],
  activeEmployees: EmployeeForMetrics[],
  industryTurnoverRate: number,
  periodDays: number = 365,
): RetentionMetrics {
  const cutoff = daysAgo(periodDays);
  const periodEvents = events.filter((e) => e.event_date >= cutoff);
  const hires = periodEvents.filter((e) => e.event_type === 'hired').length;
  const departureEvents = periodEvents.filter((e) => e.event_type === 'deactivated');
  const leavers = departureEvents.length;

  const voluntaryLeavers = departureEvents.filter((e) =>
    e.departure_reason === 'resigned'
  ).length;
  const involuntaryLeavers = leavers - voluntaryLeavers;

  const closingHeadcount = activeEmployees.filter((e) => e.status === 'active').length;
  const avgTenure =
    closingHeadcount > 0
      ? activeEmployees
          .filter((e) => e.status === 'active')
          .reduce((s, e) => s + tenureMonths(e.start_date), 0) / closingHeadcount
      : 0;

  if (periodEvents.length === 0) {
    const estimatedLeavers = Math.round(closingHeadcount * (industryTurnoverRate / 100));
    return {
      openingHeadcount: closingHeadcount,
      closingHeadcount,
      leavers: estimatedLeavers,
      hires: 0,
      turnoverRate: industryTurnoverRate,
      retentionRate: Math.round((100 - industryTurnoverRate) * 10) / 10,
      growthRate: 0,
      voluntaryLeavers: estimatedLeavers,
      involuntaryLeavers: 0,
      voluntaryTurnoverRate: industryTurnoverRate,
      avgTenureMonths: Math.round(avgTenure),
      isReal: false,
      eventCount: 0,
    };
  }

  const openingHeadcount = Math.max(1, closingHeadcount - hires + leavers);
  const avgHeadcount = (openingHeadcount + closingHeadcount) / 2;
  const turnoverRate = avgHeadcount > 0 ? (leavers / avgHeadcount) * 100 : 0;
  const retentionRate = openingHeadcount > 0 ? ((openingHeadcount - leavers) / openingHeadcount) * 100 : 100;
  const growthRate = openingHeadcount > 0 ? ((closingHeadcount - openingHeadcount) / openingHeadcount) * 100 : 0;
  const voluntaryTurnoverRate = avgHeadcount > 0 ? (voluntaryLeavers / avgHeadcount) * 100 : 0;

  return {
    openingHeadcount,
    closingHeadcount,
    leavers,
    hires,
    turnoverRate: Math.round(turnoverRate * 10) / 10,
    retentionRate: Math.round(retentionRate * 10) / 10,
    growthRate: Math.round(growthRate * 10) / 10,
    voluntaryLeavers,
    involuntaryLeavers,
    voluntaryTurnoverRate: Math.round(voluntaryTurnoverRate * 10) / 10,
    avgTenureMonths: Math.round(avgTenure),
    isReal: true,
    eventCount: periodEvents.length,
  };
}

// ── calculateGrowthMetrics ─────────────────────────────────────────────────

export function calculateGrowthMetrics(
  events: LifecycleEvent[],
  activeEmployees: EmployeeForMetrics[],
): GrowthMetrics {
  const d30 = daysAgo(30);
  const d90 = daysAgo(90);

  const hiresLast30Days = events.filter((e) => e.event_type === 'hired' && e.event_date >= d30).length;
  const hiresLast90Days = events.filter((e) => e.event_type === 'hired' && e.event_date >= d90).length;
  const departuresLast30Days = events.filter((e) => e.event_type === 'deactivated' && e.event_date >= d30).length;
  const departuresLast90Days = events.filter((e) => e.event_type === 'deactivated' && e.event_date >= d90).length;
  const netHeadcountChange =
    events.filter((e) => e.event_type === 'hired').length -
    events.filter((e) => e.event_type === 'deactivated').length;

  // Dept with most hires in 90 days
  const hiresByDept: Record<string, number> = {};
  const leavesByDept: Record<string, number> = {};
  for (const e of events.filter((e) => e.event_date >= d90)) {
    const dept = e.department ?? 'Unknown';
    if (e.event_type === 'hired') hiresByDept[dept] = (hiresByDept[dept] ?? 0) + 1;
    if (e.event_type === 'deactivated') leavesByDept[dept] = (leavesByDept[dept] ?? 0) + 1;
  }

  const fastestGrowingDept = Object.keys(hiresByDept).length > 0
    ? Object.entries(hiresByDept).sort(([, a], [, b]) => b - a)[0][0]
    : null;

  // Dept with highest leaver count relative to active headcount
  const activeDeptCount: Record<string, number> = {};
  for (const e of activeEmployees.filter((e) => e.status === 'active')) {
    const dept = e.department ?? 'Unknown';
    activeDeptCount[dept] = (activeDeptCount[dept] ?? 0) + 1;
  }
  let highestLeaveRateDept: string | null = null;
  let highestRate = 0;
  for (const [dept, leaves] of Object.entries(leavesByDept)) {
    const active = activeDeptCount[dept] ?? 1;
    const rate = leaves / active;
    if (rate > highestRate) { highestRate = rate; highestLeaveRateDept = dept; }
  }

  return {
    netHeadcountChange,
    hiresLast30Days,
    hiresLast90Days,
    departuresLast30Days,
    departuresLast90Days,
    fastestGrowingDept,
    highestLeaveRateDept,
  };
}

// ── getCohortRetention ─────────────────────────────────────────────────────

/**
 * Group hires by month and track how many are still active.
 * Returns last 6 cohorts sorted oldest → newest.
 */
export function getCohortRetention(
  events: LifecycleEvent[],
  activeEmployeeIds: Set<string>,
): CohortData[] {
  const hireEvents = events.filter((e) => e.event_type === 'hired');
  const cohortMap: Record<string, string[]> = {};

  for (const e of hireEvents) {
    const month = e.event_date.slice(0, 7);
    if (!cohortMap[month]) cohortMap[month] = [];
    cohortMap[month].push(e.employee_id);
  }

  return Object.entries(cohortMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([cohortMonth, ids]) => {
      const hires = ids.length;
      const stillActive = ids.filter((id) => activeEmployeeIds.has(id)).length;
      return {
        cohortMonth,
        cohortLabel: toQuarterLabel(cohortMonth),
        hires,
        stillActive,
        retentionRate: hires > 0 ? Math.round((stillActive / hires) * 100) : 100,
      };
    });
}

// ── identifyFlightRisk ─────────────────────────────────────────────────────

/**
 * Identify employee groups at flight risk.
 * Returns NO individual names — only dept/tenure-band aggregates.
 */
export function identifyFlightRisk(
  employees: EmployeeForMetrics[],
  events: LifecycleEvent[],
  industryTurnoverRate: number,
): FlightRisk[] {
  const now = new Date();
  const d90 = daysAgo(90);

  const recentDepartureDepts = new Set(
    events
      .filter((e) => e.event_type === 'deactivated' && e.event_date >= d90)
      .map((e) => e.department ?? 'Unknown'),
  );

  const activeEmps = employees.filter((e) => e.status === 'active');
  const avgOrgSalary =
    activeEmps.length > 0
      ? activeEmps.reduce((s, e) => s + e.gross_salary, 0) / activeEmps.length
      : 0;

  // Group by department
  const deptGroups: Record<string, EmployeeForMetrics[]> = {};
  for (const emp of activeEmps) {
    const dept = emp.department ?? 'Unknown';
    if (!deptGroups[dept]) deptGroups[dept] = [];
    deptGroups[dept].push(emp);
  }

  const risks: FlightRisk[] = [];
  for (const [dept, emps] of Object.entries(deptGroups)) {
    const avgTenure =
      emps.reduce((s, e) => {
        return s + Math.floor((now.getTime() - new Date(e.start_date).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
      }, 0) / emps.length;

    const avgSalary = emps.reduce((s, e) => s + e.gross_salary, 0) / emps.length;
    const signals: string[] = [];
    let riskScore = 0;

    // Tenure band risk (< 1 year most at risk)
    if (avgTenure < 12) {
      riskScore += 25;
      signals.push('Average tenure < 1 year');
    } else if (avgTenure > 24 && avgTenure < 36) {
      riskScore += 15;
      signals.push('2–3 year tenure (common departure window)');
    }

    // Recent departure in same dept
    if (recentDepartureDepts.has(dept)) {
      riskScore += 25;
      signals.push('Recent departure in this department');
    }

    // High industry turnover
    if (industryTurnoverRate > 35) {
      riskScore += 15;
      signals.push(`High industry turnover rate (${industryTurnoverRate}%)`);
    }

    // Below-average salary
    if (avgOrgSalary > 0 && avgSalary < avgOrgSalary * 0.85) {
      riskScore += 20;
      signals.push('Department avg. salary below org average');
    }

    if (riskScore === 0) continue;

    risks.push({
      department: dept,
      headcount: emps.length,
      avgTenureMonths: Math.round(avgTenure),
      riskScore: Math.min(100, riskScore),
      riskLevel: riskScore >= 50 ? 'high' : riskScore >= 25 ? 'medium' : 'low',
      signals,
    });
  }

  return risks.sort((a, b) => b.riskScore - a.riskScore);
}

// ── costOfLeavers ──────────────────────────────────────────────────────────

/**
 * Estimate total cost of all deactivated employees this year.
 * Uses salary × cost-to-replace multiplier from industry baseline.
 */
export function costOfLeavers(
  events: LifecycleEvent[],
  costToReplaceMultiplier: number,
  periodDays: number = 365,
): number {
  const cutoff = daysAgo(periodDays);
  return events
    .filter((e) => e.event_type === 'deactivated' && e.event_date >= cutoff)
    .reduce((sum, e) => {
      const salary = e.gross_salary ?? (e.new_value?.gross_salary as number | undefined) ?? 0;
      return sum + salary * costToReplaceMultiplier;
    }, 0);
}
