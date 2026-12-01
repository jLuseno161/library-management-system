const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Calendar day in UTC, so time of day doesn't matter.
const utcDay = (d: Date): number =>
  Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

/**
 * Fine for a late return: ratePerDay for every calendar day after the due date.
 * Returning on or before the due date (at any time of day) costs nothing.
 */
export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay: number): number {
  if (Number.isNaN(dueDate.getTime()) || Number.isNaN(returnDate.getTime())) {
    throw new RangeError('Invalid date');
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a non-negative number');
  }
  const daysLate = Math.round((utcDay(returnDate) - utcDay(dueDate)) / MS_PER_DAY);
  return daysLate > 0 ? daysLate * ratePerDay : 0;
}