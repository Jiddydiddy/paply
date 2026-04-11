'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

// ── Types ──────────────────────────────────────────────────────────────────

interface IndustryBaseline {
  turnover: number;
  ctr: number;
  tti: number;
  cph: number;
}

interface Inputs {
  industry: string;
  region: string;
  headcount: number;
  avgSalary: number;
  companyName: string;
  customTurnover: string;
  targetImprovement: number;
  openRoles: number;
  customTTI: string;
  sacrificeParticipation: number;
  avgSacrificeAmount: number;
  employmentAllowance: string;
}

interface Calc {
  adjustedSalary: number;
  totalSalary: number;
  niPerEmployee: number;
  totalNI: number;
  pension: number;
  totalPeopleCost: number;
  turnoverRate: number;
  leavers: number;
  turnoverCost: number;
  sacrificeSaving: number;
  eaAmount: number;
  netNI: number;
  tti: number;
  vacancyDrag: number;
  totalHiringCost: number;
  improvedTurnoverRate: number;
  improvedLeavers: number;
  improvedTurnoverCost: number;
  retentionSaving: number;
  cph: number;
  baseline: IndustryBaseline;
}

// ── Constants ──────────────────────────────────────────────────────────────

const INDUSTRY_BASELINES: Record<string, IndustryBaseline> = {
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

const REGION_MULTIPLIERS: Record<string, number> = {
  london: 1.25, southeast: 1.1, midlands: 1.0,
  northwest: 1.0, northeast: 0.92, scotland: 0.95, wales: 0.90,
};

const INDUSTRIES = [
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

const REGIONS = [
  { value: 'london',    label: 'London' },
  { value: 'southeast', label: 'South East' },
  { value: 'midlands',  label: 'Midlands' },
  { value: 'northwest', label: 'North West' },
  { value: 'northeast', label: 'North East' },
  { value: 'scotland',  label: 'Scotland' },
  { value: 'wales',     label: 'Wales' },
];

const TABS = ['Overview', 'Retention', 'Attraction & Hiring', 'NI & Economics', 'Market Intelligence'];

const NEWS_ITEMS = [
  {
    category: 'NI & Tax',
    headline: 'Employer NI rises to 15% — threshold drops to £5,000',
    impact: 'For a 20-person business on £35k average salary, this adds approximately £8,400 to your annual NI bill vs 2024. Salary sacrifice is now the most effective legal offset.',
    date: 'Apr 2026',
    level: 'high',
  },
  {
    category: 'Employment Law',
    headline: 'Statutory Sick Pay becomes a day-one right from 6 April 2026',
    impact: 'The 3-day waiting period is abolished. SSP rises to £123.25/week. All employees are eligible regardless of earnings. Review your absence policies immediately.',
    date: 'Apr 2026',
    level: 'high',
  },
  {
    category: 'National Minimum Wage',
    headline: 'National Living Wage rises to £12.71/hour from 1 April 2026',
    impact: '21+ rate increases 4.1%. Hospitality, retail, and care sectors most affected. Review salary sacrifice — employees must remain above NMW after deductions.',
    date: 'Apr 2026',
    level: 'high',
  },
  {
    category: 'Payroll Compliance',
    headline: 'Mandatory payrolling of Benefits in Kind from April 2026',
    impact: 'Most taxable benefits must now be reported in real time via payroll rather than P11D. Employers who missed registration face penalties.',
    date: 'Mar 2026',
    level: 'high',
  },
  {
    category: 'Employment Rights',
    headline: 'Paternity and parental leave become day-one rights',
    impact: 'From 6 April 2026, paternity leave and unpaid parental leave require no qualifying service period. Update contracts and onboarding materials now.',
    date: 'Apr 2026',
    level: 'medium',
  },
  {
    category: 'Pensions',
    headline: 'New state pension rises 4.8% — Pensions Dashboard deadline October 2026',
    impact: 'All occupational pension schemes must connect to Pensions Dashboard by 31 October 2026. Review your pension provider\'s readiness immediately.',
    date: 'Apr 2026',
    level: 'medium',
  },
  {
    category: 'Salary Sacrifice',
    headline: 'Salary sacrifice popularity surges following NI rate rise',
    impact: 'Pension, EV, and cycle-to-work schemes provide direct NI relief for employer and employee. Average employer saving is £680/year per participating employee.',
    date: 'Mar 2026',
    level: 'medium',
  },
  {
    category: 'Fair Work Agency',
    headline: 'New Fair Work Agency launches April 2026 with enforcement powers',
    impact: 'Covers minimum wage, holiday pay, sick pay, and agency workers. Payroll errors now carry significantly higher enforcement risk. Audit your payroll immediately.',
    date: 'Apr 2026',
    level: 'medium',
  },
  {
    category: 'Apprenticeships',
    headline: 'Government fully funds apprentices under 25 at non-levy SMEs from 2026',
    impact: 'Training and assessment costs for apprentices under 25 are now fully government-funded. A major opportunity to reduce hiring costs for skilled roles.',
    date: 'Jan 2026',
    level: 'low',
  },
  {
    category: 'Talent & Retention',
    headline: 'UK time-to-hire up 18% year on year as labour market tightens',
    impact: 'Competitive salaries and flexible benefits are the primary differentiator. Employers offering salary benchmarking fill roles 40% faster than those who don\'t.',
    date: 'Mar 2026',
    level: 'medium',
  },
];

const DEFAULT_INPUTS: Inputs = {
  industry: 'professional',
  region: 'london',
  headcount: 20,
  avgSalary: 35000,
  companyName: '',
  customTurnover: '',
  targetImprovement: 2,
  openRoles: 2,
  customTTI: '',
  sacrificeParticipation: 30,
  avgSacrificeAmount: 3000,
  employmentAllowance: 'eligible',
};

// ── Helpers ────────────────────────────────────────────────────────────────

function fmt(n: number): string {
  return '£' + Math.round(n).toLocaleString('en-GB');
}

function calculate(inputs: Inputs): Calc {
  const baseline = INDUSTRY_BASELINES[inputs.industry] ?? INDUSTRY_BASELINES.professional;
  const regionMult = REGION_MULTIPLIERS[inputs.region] ?? 1.0;

  const adjustedSalary = inputs.avgSalary * regionMult;
  const totalSalary = inputs.headcount * adjustedSalary;

  const niPerEmployee = Math.max(0, (adjustedSalary - 5000) * 0.15);
  const totalNI = inputs.headcount * niPerEmployee;

  const pension = totalSalary * 0.03;
  const totalPeopleCost = totalSalary + totalNI + pension;

  const turnoverRate =
    inputs.customTurnover !== '' ? Math.max(0, parseFloat(inputs.customTurnover) || 0) : baseline.turnover;
  const leavers = inputs.headcount * (turnoverRate / 100);
  const turnoverCost = leavers * (adjustedSalary * baseline.ctr);

  const participatingEmployees = inputs.headcount * (inputs.sacrificeParticipation / 100);
  const sacrificeSaving = participatingEmployees * inputs.avgSacrificeAmount * 0.15;
  const eaAmount = inputs.employmentAllowance === 'eligible' ? 10500 : 0;
  const netNI = Math.max(0, totalNI - sacrificeSaving - eaAmount);

  const tti =
    inputs.customTTI !== '' ? Math.max(0, parseFloat(inputs.customTTI) || 0) : baseline.tti;
  const vacancyDrag = inputs.openRoles * (adjustedSalary / 365) * tti * 0.5;
  const totalHiringCost = inputs.openRoles * baseline.cph + vacancyDrag;

  const improvedTurnoverRate = Math.max(0, turnoverRate - inputs.targetImprovement);
  const improvedLeavers = inputs.headcount * (improvedTurnoverRate / 100);
  const improvedTurnoverCost = improvedLeavers * (adjustedSalary * baseline.ctr);
  const retentionSaving = turnoverCost - improvedTurnoverCost;

  return {
    adjustedSalary, totalSalary, niPerEmployee, totalNI, pension, totalPeopleCost,
    turnoverRate, leavers, turnoverCost,
    sacrificeSaving, eaAmount, netNI,
    tti, vacancyDrag, totalHiringCost,
    improvedTurnoverRate, improvedLeavers, improvedTurnoverCost, retentionSaving,
    cph: baseline.cph,
    baseline,
  };
}

// ── Input style helpers ────────────────────────────────────────────────────

const inputBase: React.CSSProperties = {
  width: '100%',
  backgroundColor: '#191D24',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '14px',
  color: '#F4F3EF',
  outline: 'none',
  fontFamily: "'DM Sans', system-ui, sans-serif",
};

// ── Small shared UI ────────────────────────────────────────────────────────

function MetricCard({
  label, value, sub, coral, green, amber,
}: {
  label: string; value: string; sub?: string;
  coral?: boolean; green?: boolean; amber?: boolean;
}) {
  const color = coral ? '#FF4D3D' : green ? '#00E27A' : amber ? '#F59E0B' : '#F4F3EF';
  return (
    <div style={{
      backgroundColor: '#111418',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '12px',
      padding: '20px',
    }}>
      <p style={{ fontSize: '11px', color: 'rgba(244,243,239,0.5)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
        {label}
      </p>
      <p style={{ fontSize: '26px', fontWeight: 700, color, fontFamily: "'Syne', system-ui, sans-serif", lineHeight: 1.1 }}>
        {value}
      </p>
      {sub && (
        <p style={{ fontSize: '12px', color: 'rgba(244,243,239,0.4)', marginTop: '4px' }}>{sub}</p>
      )}
    </div>
  );
}

function TipBox({ text }: { text: string }) {
  return (
    <div style={{
      backgroundColor: 'rgba(255,77,61,0.06)',
      border: '1px solid rgba(255,77,61,0.2)',
      borderRadius: '12px',
      padding: '16px 20px',
      marginTop: '24px',
    }}>
      <p style={{ fontSize: '14px', color: 'rgba(244,243,239,0.75)', lineHeight: 1.6 }}>
        <span style={{ color: '#FF4D3D', fontWeight: 600 }}>Tip: </span>
        {text}
      </p>
    </div>
  );
}

function Badge({ children, type }: { children: React.ReactNode; type: 'coral' | 'green' | 'amber' | 'default' }) {
  const styles: Record<string, React.CSSProperties> = {
    coral:   { backgroundColor: 'rgba(255,77,61,0.15)',   color: '#FF4D3D', border: '1px solid rgba(255,77,61,0.25)' },
    green:   { backgroundColor: 'rgba(0,226,122,0.12)',   color: '#00E27A', border: '1px solid rgba(0,226,122,0.25)' },
    amber:   { backgroundColor: 'rgba(245,158,11,0.12)',  color: '#F59E0B', border: '1px solid rgba(245,158,11,0.25)' },
    default: { backgroundColor: 'rgba(255,255,255,0.06)', color: 'rgba(244,243,239,0.6)', border: '1px solid rgba(255,255,255,0.06)' },
  };
  return (
    <span style={{
      ...styles[type],
      fontSize: '11px',
      fontWeight: 600,
      borderRadius: '4px',
      padding: '2px 8px',
      whiteSpace: 'nowrap' as const,
    }}>
      {children}
    </span>
  );
}

function RiskBadge({ turnover }: { turnover: number }) {
  if (turnover > 40) return <Badge type="coral">High</Badge>;
  if (turnover > 20) return <Badge type="amber">Moderate</Badge>;
  return <Badge type="green">Low</Badge>;
}

function ImpactDots({ level }: { level: string }) {
  const count = level === 'high' ? 3 : level === 'medium' ? 2 : 1;
  const color = level === 'high' ? '#FF4D3D' : level === 'medium' ? '#F59E0B' : '#00E27A';
  return (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: '8px', height: '8px', borderRadius: '50%',
            backgroundColor: i < count ? color : 'rgba(255,255,255,0.1)',
          }}
        />
      ))}
    </div>
  );
}

function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: '#111418',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '12px',
      overflow: 'hidden',
    }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          {children}
        </table>
      </div>
    </div>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th style={{
      padding: '12px 20px',
      textAlign: right ? 'right' : 'left',
      fontSize: '11px',
      fontWeight: 600,
      color: 'rgba(244,243,239,0.45)',
      textTransform: 'uppercase',
      letterSpacing: '0.07em',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </th>
  );
}

function Td({ children, right, mono, muted }: { children: React.ReactNode; right?: boolean; mono?: boolean; muted?: boolean }) {
  return (
    <td style={{
      padding: '14px 20px',
      textAlign: right ? 'right' : 'left',
      fontSize: '14px',
      color: muted ? 'rgba(244,243,239,0.55)' : '#F4F3EF',
      borderBottom: '1px solid rgba(255,255,255,0.04)',
      fontFamily: mono ? "'DM Mono', monospace" : undefined,
    }}>
      {children}
    </td>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  color: 'rgba(244,243,239,0.5)',
  marginBottom: '6px',
  fontWeight: 500,
};

// ── Tab 1: Overview ────────────────────────────────────────────────────────

function OverviewTab({ calc, inputs }: { calc: Calc; inputs: Inputs }) {
  const hiringAnnual = inputs.openRoles * calc.cph;
  const hiringPerEmp = inputs.headcount > 0 ? (hiringAnnual + calc.vacancyDrag) / inputs.headcount : 0;

  const rows = [
    {
      label: 'Base salaries',
      annual: calc.totalSalary,
      perEmp: calc.adjustedSalary,
      badge: <Badge type="green">Stable</Badge>,
    },
    {
      label: 'Employer NI (15%)',
      annual: calc.totalNI,
      perEmp: calc.niPerEmployee,
      badge: <Badge type="coral">Rising</Badge>,
    },
    {
      label: 'Pension contributions (3% min)',
      annual: calc.pension,
      perEmp: inputs.headcount > 0 ? calc.pension / inputs.headcount : 0,
      badge: <Badge type="amber">Review</Badge>,
    },
    {
      label: 'Annual staff turnover cost',
      annual: calc.turnoverCost,
      perEmp: inputs.headcount > 0 ? calc.turnoverCost / inputs.headcount : 0,
      badge: <RiskBadge turnover={calc.turnoverRate} />,
    },
    {
      label: 'Hiring & vacancy cost',
      annual: hiringAnnual + calc.vacancyDrag,
      perEmp: hiringPerEmp,
      badge: <Badge type="amber">Moderate</Badge>,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        <MetricCard label="Total annual people cost" value={fmt(calc.totalPeopleCost)} sub="salary + NI + pension" coral />
        <MetricCard label="Employer NI liability" value={fmt(calc.totalNI)} sub="15% above £5k threshold" />
        <MetricCard label="Annual staff turnover cost" value={fmt(calc.turnoverCost)} sub={`${calc.leavers.toFixed(1)} leavers / yr`} coral />
        <MetricCard label="NI savings opportunity" value={fmt(calc.sacrificeSaving)} sub="via salary sacrifice" green />
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>Cost component</Th>
            <Th right>Annual total</Th>
            <Th right>Per employee</Th>
            <Th right>Status</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: i === rows.length - 1 ? 'none' : undefined }}>
              <Td>{row.label}</Td>
              <Td right mono>{fmt(row.annual)}</Td>
              <Td right mono muted>{fmt(row.perEmp)}</Td>
              <td style={{ padding: '14px 20px', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                {row.badge}
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <TipBox text="The total cost of your people is typically 25–35% more than their headline salaries. Paply shows you the whole picture in real time." />
    </div>
  );
}

// ── Tab 2: Retention ───────────────────────────────────────────────────────

function RetentionTab({
  calc, inputs, setInputs,
}: {
  calc: Calc;
  inputs: Inputs;
  setInputs: React.Dispatch<React.SetStateAction<Inputs>>;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div>
          <label style={labelStyle}>Current turnover rate %</label>
          <input
            type="number"
            placeholder={`Auto from industry (${calc.baseline.turnover}%)`}
            value={inputs.customTurnover}
            onChange={(e) => setInputs((p) => ({ ...p, customTurnover: e.target.value }))}
            style={inputBase}
          />
        </div>
        <div>
          <label style={labelStyle}>Target improvement (pp)</label>
          <input
            type="number"
            value={inputs.targetImprovement}
            onChange={(e) => setInputs((p) => ({ ...p, targetImprovement: parseFloat(e.target.value) || 0 }))}
            style={inputBase}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        <MetricCard label="Annual leavers" value={calc.leavers.toFixed(1)} sub="estimated headcount" />
        <MetricCard label="Annual churn cost" value={fmt(calc.turnoverCost)} sub="replacement cost total" coral />
        <MetricCard label="Saving from improvement" value={fmt(calc.retentionSaving)} sub={`-${inputs.targetImprovement}pp turnover`} green />
        <MetricCard label="Industry turnover baseline" value={`${calc.baseline.turnover}%`} sub="ONS sector average" amber />
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>Scenario</Th>
            <Th right>Turnover rate</Th>
            <Th right>Annual leavers</Th>
            <Th right>Annual cost</Th>
            <Th right>Saving vs baseline</Th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <Td>Current baseline</Td>
            <Td right mono>{calc.turnoverRate.toFixed(1)}%</Td>
            <Td right mono>{calc.leavers.toFixed(1)}</Td>
            <Td right mono>{fmt(calc.turnoverCost)}</Td>
            <Td right mono muted>—</Td>
          </tr>
          <tr style={{ borderBottom: 'none' }}>
            <td style={{ padding: '14px 20px', fontSize: '14px', color: '#00E27A', borderBottom: 'none' }}>
              Improved scenario
            </td>
            <Td right mono>{calc.improvedTurnoverRate.toFixed(1)}%</Td>
            <Td right mono>{calc.improvedLeavers.toFixed(1)}</Td>
            <Td right mono>{fmt(calc.improvedTurnoverCost)}</Td>
            <td style={{ padding: '14px 20px', textAlign: 'right', fontSize: '14px', color: '#00E27A', fontFamily: "'DM Mono', monospace", borderBottom: 'none' }}>
              {fmt(calc.retentionSaving)}
            </td>
          </tr>
        </tbody>
      </TableWrap>

      <TipBox text="Employees who feel financially recognised stay longer. Paply's benchmarking, benefits, and Olive wellbeing tool all contribute to measurable retention improvement." />
    </div>
  );
}

// ── Tab 3: Attraction & Hiring ─────────────────────────────────────────────

function HiringTab({
  calc, inputs, setInputs,
}: {
  calc: Calc;
  inputs: Inputs;
  setInputs: React.Dispatch<React.SetStateAction<Inputs>>;
}) {
  const perHireVacancyDrag = inputs.openRoles > 0 ? calc.vacancyDrag / inputs.openRoles : 0;
  const agencyFees   = calc.cph * 0.40;
  const mgmtTime     = calc.cph * 0.20;
  const onboarding   = calc.cph * 0.25;
  const productivityDrag = perHireVacancyDrag;
  const totalPerHire = agencyFees + mgmtTime + onboarding + productivityDrag;

  const breakdownRows = [
    { label: 'Agency / job board fees',    perHire: agencyFees,        all: agencyFees * inputs.openRoles },
    { label: 'Management time',            perHire: mgmtTime,          all: mgmtTime * inputs.openRoles },
    { label: 'Onboarding & training',      perHire: onboarding,        all: onboarding * inputs.openRoles },
    { label: 'Vacancy productivity loss',  perHire: productivityDrag,  all: calc.vacancyDrag },
    { label: 'Total per hire',             perHire: totalPerHire,       all: totalPerHire * inputs.openRoles },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div>
          <label style={labelStyle}>Open roles count</label>
          <input
            type="number"
            value={inputs.openRoles}
            onChange={(e) => setInputs((p) => ({ ...p, openRoles: parseInt(e.target.value) || 0 }))}
            style={inputBase}
          />
        </div>
        <div>
          <label style={labelStyle}>Avg time to hire (days)</label>
          <input
            type="number"
            placeholder={`Auto from industry (${calc.baseline.tti} days)`}
            value={inputs.customTTI}
            onChange={(e) => setInputs((p) => ({ ...p, customTTI: e.target.value }))}
            style={inputBase}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        <MetricCard label="Cost per hire" value={fmt(calc.cph)} sub="industry benchmark" coral />
        <MetricCard label="Vacancy drag cost" value={fmt(calc.vacancyDrag)} sub="productivity loss" coral />
        <MetricCard label="Total hiring cost" value={fmt(calc.totalHiringCost)} sub={`${inputs.openRoles} open roles`} />
        <MetricCard label="Industry time to hire" value={`${Math.round(calc.tti)} days`} sub="sector average" amber />
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>Cost component</Th>
            <Th right>Per hire</Th>
            <Th right>All open roles</Th>
          </tr>
        </thead>
        <tbody>
          {breakdownRows.map((row, i) => (
            <tr key={i} style={{
              borderBottom: i === breakdownRows.length - 1 ? 'none' : undefined,
              fontWeight: i === breakdownRows.length - 1 ? 600 : undefined,
            }}>
              <Td>{row.label}</Td>
              <Td right mono>{fmt(row.perHire)}</Td>
              <Td right mono muted={i < breakdownRows.length - 1}>{fmt(row.all)}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <TipBox text="A competitive salary (within 5% of market) reduces time-to-hire by 40% on average. Use Paply benchmarking before posting any new role." />
    </div>
  );
}

// ── Tab 4: NI & Economics ──────────────────────────────────────────────────

function NITab({
  calc, inputs, setInputs,
}: {
  calc: Calc;
  inputs: Inputs;
  setInputs: React.Dispatch<React.SetStateAction<Inputs>>;
}) {
  const evSaving    = inputs.headcount * 0.15 * 5000 * 0.15;
  const cycleSaving = inputs.headcount * 0.10 * 1500 * 0.15;
  const totalSaving = calc.sacrificeSaving + evSaving + cycleSaving + calc.eaAmount;

  const savingsRows = [
    { label: 'Pension salary sacrifice', saving: calc.sacrificeSaving, badge: <Badge type="green">Active</Badge> },
    { label: 'Electric vehicle scheme',  saving: evSaving,             badge: <Badge type="amber">Opportunity</Badge> },
    { label: 'Cycle to work',            saving: cycleSaving,          badge: <Badge type="amber">Opportunity</Badge> },
    {
      label: 'Employment Allowance',
      saving: calc.eaAmount,
      badge: inputs.employmentAllowance === 'eligible'
        ? <Badge type="green">Eligible</Badge>
        : <Badge type="default">Not eligible</Badge>,
    },
    { label: 'Total potential saving', saving: totalSaving, badge: null },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div>
          <label style={labelStyle}>Salary sacrifice participation %</label>
          <input
            type="number"
            value={inputs.sacrificeParticipation}
            onChange={(e) => setInputs((p) => ({ ...p, sacrificeParticipation: parseFloat(e.target.value) || 0 }))}
            style={inputBase}
          />
        </div>
        <div>
          <label style={labelStyle}>Avg sacrifice amount £/yr</label>
          <input
            type="number"
            value={inputs.avgSacrificeAmount}
            onChange={(e) => setInputs((p) => ({ ...p, avgSacrificeAmount: parseFloat(e.target.value) || 0 }))}
            style={inputBase}
          />
        </div>
        <div>
          <label style={labelStyle}>Employment Allowance</label>
          <select
            value={inputs.employmentAllowance}
            onChange={(e) => setInputs((p) => ({ ...p, employmentAllowance: e.target.value }))}
            style={{ ...inputBase, cursor: 'pointer' }}
          >
            <option value="eligible">Eligible — £10,500</option>
            <option value="not_eligible">Not eligible</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        <MetricCard label="Gross NI liability" value={fmt(calc.totalNI)} sub="before offsets" coral />
        <MetricCard label="Salary sacrifice saving" value={fmt(calc.sacrificeSaving)} sub={`${inputs.sacrificeParticipation}% participating`} green />
        <MetricCard label="Employment allowance" value={fmt(calc.eaAmount)} sub={inputs.employmentAllowance === 'eligible' ? 'April 2026 rate' : 'Not applicable'} green />
        <MetricCard label="Net NI after offsets" value={fmt(calc.netNI)} sub="net liability" amber />
      </div>

      <TableWrap>
        <thead>
          <tr>
            <Th>Saving mechanism</Th>
            <Th right>Annual saving</Th>
            <Th right>Status</Th>
          </tr>
        </thead>
        <tbody>
          {savingsRows.map((row, i) => (
            <tr key={i} style={{
              borderBottom: i === savingsRows.length - 1 ? 'none' : undefined,
              fontWeight: i === savingsRows.length - 1 ? 600 : undefined,
            }}>
              <Td>{row.label}</Td>
              <Td right mono>{fmt(row.saving)}</Td>
              <td style={{ padding: '14px 20px', textAlign: 'right', borderBottom: i === savingsRows.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)' }}>
                {row.badge}
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <TipBox text="April 2026 update: Employer NI is now 15% with a reduced £5,000 threshold. Employment Allowance has increased to £10,500. Salary sacrifice is more valuable than ever." />
    </div>
  );
}

// ── Tab 5: Market Intelligence ─────────────────────────────────────────────

function MarketTab() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
      {NEWS_ITEMS.map((item, i) => (
        <div
          key={i}
          style={{
            backgroundColor: '#111418',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{
              fontSize: '11px',
              fontFamily: "'DM Mono', monospace",
              color: '#FF4D3D',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}>
              {item.category}
            </span>
            <span style={{ fontSize: '11px', color: 'rgba(244,243,239,0.4)', fontFamily: "'DM Mono', monospace" }}>
              {item.date}
            </span>
          </div>
          <p style={{
            fontSize: '15px',
            fontWeight: 700,
            fontFamily: "'Syne', system-ui, sans-serif",
            color: '#F4F3EF',
            lineHeight: 1.35,
          }}>
            {item.headline}
          </p>
          <p style={{ fontSize: '13px', color: 'rgba(244,243,239,0.6)', lineHeight: 1.55 }}>
            {item.impact}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <ImpactDots level={item.level} />
            <span style={{ fontSize: '11px', color: 'rgba(244,243,239,0.35)', textTransform: 'capitalize' }}>
              {item.level} impact
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function IntelligencePage() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const [activeTab, setActiveTab] = useState(0);

  // ── Lead wall state ───────────────────────────────────────────────────────
  const [unlocked, setUnlocked]         = useState(false);
  const [showBar, setShowBar]           = useState(false);
  const [showModal, setShowModal]       = useState(false);
  const [pendingTab, setPendingTab]     = useState<number | null>(null);
  const [leadEmail, setLeadEmail]       = useState('');
  const [leadName, setLeadName]         = useState('');
  const [leadLoading, setLeadLoading]   = useState(false);
  const [leadDone, setLeadDone]         = useState(false);
  const [leadError, setLeadError]       = useState('');

  // Check localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('intel_unlocked') === '1') {
      setUnlocked(true);
    }
  }, []);

  // Show bar after 60 seconds (once per session, only if not unlocked)
  useEffect(() => {
    if (unlocked) return;
    if (typeof window !== 'undefined' && sessionStorage.getItem('intel_bar_shown')) return;
    const t = setTimeout(() => {
      setShowBar(true);
      if (typeof window !== 'undefined') sessionStorage.setItem('intel_bar_shown', '1');
    }, 60000);
    return () => clearTimeout(t);
  }, [unlocked]);

  // Gate tab clicks — tabs 1-4 require lead capture
  const handleTabClick = useCallback((i: number) => {
    if (i === 0 || unlocked) {
      setActiveTab(i);
      return;
    }
    setPendingTab(i);
    setShowModal(true);
    setShowBar(false);
  }, [unlocked]);

  // Save lead + unlock
  const submitLead = useCallback(async () => {
    if (!leadEmail.trim()) { setLeadError('Please enter your email.'); return; }
    setLeadError('');
    setLeadLoading(true);
    try {
      const supabase = createClient();
      await supabase.from('leads').insert({
        email: leadEmail.trim().toLowerCase(),
        company_name: inputs.companyName || null,
        industry: INDUSTRIES.find((ind) => ind.value === inputs.industry)?.label ?? inputs.industry,
        source: 'intelligence_tool',
        calc_headcount: inputs.headcount,
        calc_avg_salary: inputs.avgSalary,
        calc_industry: inputs.industry,
        calc_region: inputs.region,
        calc_total_cost: Math.round(calculate(inputs).totalPeopleCost),
        calc_turnover_cost: Math.round(calculate(inputs).turnoverCost),
        calc_ni_saving: Math.round(calculate(inputs).sacrificeSaving),
      });
    } catch { /* silent — unlock regardless */ }
    if (typeof window !== 'undefined') localStorage.setItem('intel_unlocked', '1');
    setUnlocked(true);
    setLeadDone(true);
    setLeadLoading(false);
    setTimeout(() => {
      setShowModal(false);
      setShowBar(false);
      if (pendingTab !== null) { setActiveTab(pendingTab); setPendingTab(null); }
    }, 1200);
  }, [leadEmail, inputs, pendingTab]);

  const calc = useMemo(() => calculate(inputs), [inputs]);
  const industryLabel = INDUSTRIES.find((i) => i.value === inputs.industry)?.label ?? '';

  const update = (field: keyof Inputs, value: string | number) =>
    setInputs((p) => ({ ...p, [field]: value }));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080B0F; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.4; }
        input::placeholder { color: rgba(244,243,239,0.3); }
        select option { background: #191D24; color: #F4F3EF; }
        @media print {
          .intel-nav, .intel-cta { display: none !important; }
          body { background: white !important; color: black !important; }
        }
      `}</style>

      <div style={{ minHeight: '100vh', backgroundColor: '#080B0F', color: '#F4F3EF', fontFamily: "'DM Sans', system-ui, sans-serif" }}>

        {/* ── Nav ── */}
        <nav className="intel-nav" style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          backgroundColor: 'rgba(8,11,15,0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: '32px', height: '32px', backgroundColor: '#FF4D3D',
              borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '15px', fontWeight: 800, color: 'white', fontFamily: "'Syne', sans-serif", letterSpacing: '-0.01em',
            }}>
              P.
            </div>
            <span style={{ fontSize: '17px', fontWeight: 700, fontFamily: "'Syne', system-ui, sans-serif", color: '#F4F3EF' }}>
              Paply
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '11px',
              fontFamily: "'DM Mono', monospace",
              color: '#FF4D3D',
              backgroundColor: 'rgba(255,77,61,0.1)',
              border: '1px solid rgba(255,77,61,0.2)',
              borderRadius: '6px',
              padding: '4px 10px',
              fontWeight: 500,
            }}>
              People Cost Intelligence
            </span>
            <Link href="/" style={{
              fontSize: '13px', color: 'rgba(244,243,239,0.55)',
              textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              ← Back to Paply
            </Link>
            <button
              onClick={() => window.print()}
              style={{
                fontSize: '13px', color: 'rgba(244,243,239,0.65)',
                backgroundColor: 'transparent',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', padding: '6px 14px', cursor: 'pointer',
              }}
            >
              Print report
            </button>
            <Link href="/" style={{
              fontSize: '13px', fontWeight: 600, color: 'white',
              backgroundColor: '#FF4D3D', borderRadius: '8px',
              padding: '6px 16px', textDecoration: 'none',
            }}>
              Get early access
            </Link>
          </div>
        </nav>

        {/* ── Main content ── */}
        <main style={{ paddingTop: '60px' }}>

          {/* ── Hero ── */}
          <section style={{ padding: '72px 24px 48px', maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            <p style={{
              fontSize: '12px',
              fontFamily: "'DM Mono', monospace",
              color: 'rgba(244,243,239,0.45)',
              letterSpacing: '0.04em',
              marginBottom: '24px',
            }}>
              Powered by ONS data · UK workforce economics · April 2026
            </p>

            <h1 style={{ lineHeight: 1.05, marginBottom: '20px' }}>
              <span style={{ display: 'block', fontSize: 'clamp(44px, 7vw, 72px)', fontWeight: 800, fontFamily: "'Syne', system-ui, sans-serif", color: '#F4F3EF' }}>
                People cost
              </span>
              <span style={{ display: 'block', fontSize: 'clamp(44px, 7vw, 72px)', fontWeight: 800, fontFamily: "'Syne', system-ui, sans-serif', color: '#FF4D3D" }}>
                <span style={{ color: '#FF4D3D' }}>intelligence.</span>
              </span>
            </h1>

            <p style={{ fontSize: '18px', color: 'rgba(244,243,239,0.65)', lineHeight: 1.6, maxWidth: '580px', margin: '0 auto 28px' }}>
              Model the true cost of your workforce — retention risk, hiring drag, NI savings, and people ROI. Built for UK founders who want answers, not spreadsheets.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
              {['ONS workforce data', 'Updates live as you type', 'Free, no login required'].map((pill) => (
                <div key={pill} style={{
                  display: 'flex', alignItems: 'center', gap: '7px',
                  fontSize: '13px', color: 'rgba(244,243,239,0.6)',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '100px', padding: '6px 14px',
                }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#00E27A', flexShrink: 0 }} />
                  {pill}
                </div>
              ))}
            </div>
          </section>

          {/* ── Global inputs ── */}
          <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px 32px' }}>
            <div style={{
              backgroundColor: '#111418',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '16px',
              padding: '24px',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>Industry</label>
                  <select
                    value={inputs.industry}
                    onChange={(e) => update('industry', e.target.value)}
                    style={{ ...inputBase, cursor: 'pointer' }}
                  >
                    {INDUSTRIES.map((i) => (
                      <option key={i.value} value={i.value}>{i.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Region</label>
                  <select
                    value={inputs.region}
                    onChange={(e) => update('region', e.target.value)}
                    style={{ ...inputBase, cursor: 'pointer' }}
                  >
                    {REGIONS.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Headcount</label>
                  <input
                    type="number"
                    value={inputs.headcount}
                    min={1}
                    onChange={(e) => update('headcount', parseInt(e.target.value) || 1)}
                    style={inputBase}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Average salary £</label>
                  <input
                    type="number"
                    value={inputs.avgSalary}
                    step={1000}
                    onChange={(e) => update('avgSalary', parseFloat(e.target.value) || 0)}
                    style={inputBase}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Company name</label>
                  <input
                    type="text"
                    placeholder="Your company"
                    value={inputs.companyName}
                    onChange={(e) => update('companyName', e.target.value)}
                    style={inputBase}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ── Tabs ── */}
          <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px 80px' }}>
            {/* Tab nav */}
            <div style={{
              display: 'flex',
              overflowX: 'auto',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              marginBottom: '28px',
              gap: '4px',
            }}>
              {TABS.map((tab, i) => {
                const locked = i > 0 && !unlocked;
                return (
                  <button
                    key={tab}
                    onClick={() => handleTabClick(i)}
                    style={{
                      padding: '12px 18px',
                      fontSize: '14px',
                      fontWeight: activeTab === i ? 600 : 400,
                      color: activeTab === i ? '#FF4D3D' : locked ? 'rgba(244,243,239,0.3)' : 'rgba(244,243,239,0.55)',
                      backgroundColor: 'transparent',
                      border: 'none',
                      borderBottom: activeTab === i ? '2px solid #FF4D3D' : '2px solid transparent',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.15s',
                      marginBottom: '-1px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    {tab}
                    {locked && (
                      <span style={{ fontSize: '11px', opacity: 0.5 }}>🔒</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            {activeTab === 0 && <OverviewTab calc={calc} inputs={inputs} />}
            {activeTab === 1 && <RetentionTab calc={calc} inputs={inputs} setInputs={setInputs} />}
            {activeTab === 2 && <HiringTab calc={calc} inputs={inputs} setInputs={setInputs} />}
            {activeTab === 3 && <NITab calc={calc} inputs={inputs} setInputs={setInputs} />}
            {activeTab === 4 && <MarketTab />}
          </section>

          {/* ── CTA strip ── */}
          <section className="intel-cta" style={{
            backgroundColor: '#111418',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            padding: '64px 24px',
            textAlign: 'center',
          }}>
            <div style={{ maxWidth: '560px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
              <h2 style={{
                fontSize: 'clamp(24px, 4vw, 36px)',
                fontWeight: 800,
                fontFamily: "'Syne', system-ui, sans-serif",
                color: '#F4F3EF',
                lineHeight: 1.2,
              }}>
                See this data live in your Paply dashboard
              </h2>
              <p style={{ fontSize: '16px', color: 'rgba(244,243,239,0.6)', lineHeight: 1.6 }}>
                Stop modelling in spreadsheets. Paply shows your real people cost — salary, NI, pension, benefits, turnover risk — updated automatically every month.
              </p>
              <Link href="/" style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: '#FF4D3D',
                color: 'white',
                fontSize: '15px',
                fontWeight: 600,
                borderRadius: '10px',
                padding: '14px 28px',
                textDecoration: 'none',
                marginTop: '8px',
              }}>
                Get early access to Paply →
              </Link>
            </div>
          </section>

          {/* ── Book a call ── */}
          <section style={{
            padding: '72px 24px',
            maxWidth: '760px',
            margin: '0 auto',
            textAlign: 'center',
          }}>
            <p style={{
              fontSize: '11px', fontFamily: "'DM Mono', monospace",
              color: '#FF4D3D', fontWeight: 500,
              textTransform: 'uppercase', letterSpacing: '0.07em',
              marginBottom: '14px',
            }}>
              Book a call
            </p>
            <h2 style={{
              fontSize: 'clamp(22px, 3.5vw, 32px)',
              fontWeight: 800,
              fontFamily: "'Syne', system-ui, sans-serif",
              color: '#F4F3EF',
              lineHeight: 1.25,
              marginBottom: '12px',
            }}>
              Want to walk through this together?
            </h2>
            <p style={{ fontSize: '15px', color: 'rgba(244,243,239,0.55)', lineHeight: 1.6, marginBottom: '32px' }}>
              Pick a time below and we&apos;ll show you exactly how Paply tracks your people costs in real time.
            </p>
            <div style={{
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.07)',
            }}>
              <iframe
                src="https://calendar.google.com/calendar/appointments/schedules/AcZssZ1sgsfzjO66fs72BbfeGpaJc1lb1AbG4lkugyAUY-wYAtNq86RR8s4WlqW2IrCZKwYpruHUknu3?gv=true"
                style={{ border: 0, display: 'block' }}
                width="100%"
                height="600"
                frameBorder="0"
              />
            </div>
          </section>

        </main>
      </div>

      {/* ── 60-second nudge bar ── */}
      {showBar && !unlocked && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
          backgroundColor: '#111418',
          borderTop: '1px solid rgba(255,77,61,0.25)',
          padding: '14px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: '12px', flexWrap: 'wrap',
          animation: 'slideUp 0.35s cubic-bezier(0.16,1,0.3,1)',
        }}>
          <p style={{ fontSize: '14px', color: '#F4F3EF', lineHeight: 1.4, margin: 0 }}>
            <span style={{ color: '#FF4D3D', fontWeight: 600 }}>Get your personalised people cost report</span>
            {' '}emailed to you — free
          </p>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button
              onClick={() => { setPendingTab(null); setShowModal(true); setShowBar(false); }}
              style={{
                backgroundColor: '#FF4D3D', color: 'white', border: 'none',
                borderRadius: '8px', padding: '9px 18px',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Get my report →
            </button>
            <button
              onClick={() => setShowBar(false)}
              style={{
                backgroundColor: 'transparent', color: 'rgba(244,243,239,0.45)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', padding: '9px 12px',
                fontSize: '13px', cursor: 'pointer', lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ── Lead capture modal ── */}
      {showModal && !unlocked && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            backgroundColor: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div style={{
            backgroundColor: '#111418',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px',
            padding: '40px',
            maxWidth: '480px',
            width: '100%',
            position: 'relative',
            animation: 'fadeUp 0.3s cubic-bezier(0.16,1,0.3,1)',
          }}>
            {/* Close */}
            <button
              onClick={() => setShowModal(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                backgroundColor: 'transparent', border: 'none',
                color: 'rgba(244,243,239,0.35)', fontSize: '20px',
                cursor: 'pointer', lineHeight: 1, padding: '4px',
              }}
            >
              ✕
            </button>

            {leadDone ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: '40px', marginBottom: '16px' }}>✓</div>
                <p style={{
                  fontSize: '20px', fontWeight: 700,
                  fontFamily: "'Syne', system-ui, sans-serif",
                  color: '#00E27A', marginBottom: '8px',
                }}>
                  Unlocked!
                </p>
                <p style={{ fontSize: '14px', color: 'rgba(244,243,239,0.6)' }}>
                  Your full breakdown is now available.
                </p>
              </div>
            ) : (
              <>
                <p style={{
                  fontSize: '11px', fontFamily: "'DM Mono', monospace",
                  color: '#FF4D3D', fontWeight: 500,
                  textTransform: 'uppercase', letterSpacing: '0.07em',
                  marginBottom: '16px',
                }}>
                  Free · No card required
                </p>
                <h2 style={{
                  fontSize: '24px', fontWeight: 800,
                  fontFamily: "'Syne', system-ui, sans-serif",
                  color: '#F4F3EF', lineHeight: 1.25, marginBottom: '12px',
                }}>
                  Unlock your full cost breakdown
                </h2>
                <p style={{ fontSize: '14px', color: 'rgba(244,243,239,0.6)', lineHeight: 1.55, marginBottom: '24px' }}>
                  Your {industryLabel} business has an estimated{' '}
                  <span style={{ color: '#FF4D3D', fontWeight: 600 }}>{fmt(calc.totalPeopleCost)}</span>{' '}
                  in annual people costs. Enter your email to see the full retention, hiring, and NI breakdown — plus a copy sent to your inbox.
                </p>

                {/* Personalised preview numbers */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px',
                  marginBottom: '24px',
                }}>
                  {[
                    { label: 'Turnover risk', value: fmt(calc.turnoverCost), coral: true },
                    { label: 'NI savings opp.', value: fmt(calc.sacrificeSaving), green: true },
                  ].map((m) => (
                    <div key={m.label} style={{
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '10px', padding: '14px',
                    }}>
                      <p style={{ fontSize: '11px', color: 'rgba(244,243,239,0.45)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                        {m.label}
                      </p>
                      <p style={{ fontSize: '20px', fontWeight: 700, fontFamily: "'Syne', system-ui, sans-serif", color: m.coral ? '#FF4D3D' : '#00E27A' }}>
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Form */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder="First name"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    style={{ ...inputBase, padding: '12px 14px' }}
                  />
                  <input
                    type="email"
                    placeholder="Work email *"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && submitLead()}
                    style={{
                      ...inputBase,
                      padding: '12px 14px',
                      border: leadError ? '1px solid #FF4D3D' : inputBase.border,
                    }}
                  />
                  {leadError && (
                    <p style={{ fontSize: '12px', color: '#FF4D3D', margin: '-4px 0 0' }}>{leadError}</p>
                  )}
                  <button
                    onClick={submitLead}
                    disabled={leadLoading}
                    style={{
                      backgroundColor: leadLoading ? 'rgba(255,77,61,0.5)' : '#FF4D3D',
                      color: 'white', border: 'none',
                      borderRadius: '10px', padding: '14px',
                      fontSize: '15px', fontWeight: 600,
                      cursor: leadLoading ? 'not-allowed' : 'pointer',
                      marginTop: '4px',
                    }}
                  >
                    {leadLoading ? 'Unlocking…' : 'Unlock — it\'s free →'}
                  </button>
                </div>

                <p style={{ fontSize: '11px', color: 'rgba(244,243,239,0.3)', marginTop: '14px', textAlign: 'center', lineHeight: 1.5 }}>
                  No spam. We&apos;ll email a copy of your personalised report. Unsubscribe any time.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes fadeUp {
          from { transform: translateY(16px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
    </>
  );
}
