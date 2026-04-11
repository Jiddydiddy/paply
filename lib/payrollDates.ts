/**
 * Returns the next payroll date for an organisation.
 * If today is before `payday` this month, returns this month's payday.
 * Otherwise returns next month's payday.
 *
 * `payday` is a day of month (1-31). Months with fewer days are clamped
 * to the last day of that month.
 */
export function getNextPayrollDate(payday: number | null | undefined): Date {
  const safePayday = Math.max(1, Math.min(31, payday ?? 28));
  const today = new Date();

  const thisMonth = new Date(today.getFullYear(), today.getMonth(), safePayday);
  // Clamp if payday > days in month
  if (thisMonth.getMonth() !== today.getMonth()) {
    thisMonth.setDate(0); // last day of previous month (which is our target)
  }

  if (today < thisMonth) return thisMonth;

  const next = new Date(today.getFullYear(), today.getMonth() + 1, safePayday);
  if (next.getMonth() !== (today.getMonth() + 1) % 12) {
    next.setDate(0);
  }
  return next;
}

export function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
