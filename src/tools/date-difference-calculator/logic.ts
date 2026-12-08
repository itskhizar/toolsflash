export type DurationUnit = 'days' | 'weeks' | 'months' | 'years';
export type DurationDirection = 'add' | 'subtract';

export interface DateDifferenceResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  weeks: number;
  remainingDays: number;
  totalHours: number;
  businessDays: number;
  weekendDays: number;
  isReversed: boolean;
  startWeekday: string;
  endWeekday: string;
}

export interface AddDurationResult {
  resultIso: string;
  formattedDate: string;
  weekday: string;
  dayOfYear: number;
}

const MS_PER_DAY = 86_400_000;

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function parseIsoDateUtc(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) {
    throw new Error(`Invalid date format "${iso}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Calendar date "${iso}" does not exist.`);
  }
  return date;
}

function formatIsoUtc(date: Date): string {
  const y = String(date.getUTCFullYear()).padStart(4, '0');
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysInUtcMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

function addDaysUtc(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

/**
 * Computes exact calendar breakdown, total days/weeks/hours, and Mon–Fri business days between two ISO dates.
 */
export function calculateDateDifference(
  startIso: string,
  endIso: string,
  includeEndDate = false
): DateDifferenceResult {
  const start = parseIsoDateUtc(startIso);
  const end = parseIsoDateUtc(endIso);

  const isReversed = end.getTime() < start.getTime();
  const earlier = isReversed ? end : start;
  const later = isReversed ? start : end;
  const effectiveEnd = includeEndDate ? addDaysUtc(later, 1) : later;

  const totalDays = Math.round((effectiveEnd.getTime() - earlier.getTime()) / MS_PER_DAY);
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  const totalHours = totalDays * 24;

  // Exact calendar years, months, days between earlier and effectiveEnd
  let years = effectiveEnd.getUTCFullYear() - earlier.getUTCFullYear();
  let months = effectiveEnd.getUTCMonth() - earlier.getUTCMonth();
  let days = effectiveEnd.getUTCDate() - earlier.getUTCDate();

  if (days < 0) {
    const prevMonthEnd = new Date(
      Date.UTC(effectiveEnd.getUTCFullYear(), effectiveEnd.getUTCMonth(), 0)
    );
    days += prevMonthEnd.getUTCDate();
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  // O(1) Mon–Fri business day & weekend day tally across totalDays starting on `earlier`
  let businessDays = weeks * 5;
  let weekendDays = weeks * 2;
  const startDow = earlier.getUTCDay();
  for (let i = 0; i < remainingDays; i += 1) {
    const dow = (startDow + i) % 7;
    if (dow === 0 || dow === 6) {
      weekendDays += 1;
    } else {
      businessDays += 1;
    }
  }

  return {
    years,
    months,
    days,
    totalDays,
    weeks,
    remainingDays,
    totalHours,
    businessDays,
    weekendDays,
    isReversed,
    startWeekday: WEEKDAYS[start.getUTCDay()],
    endWeekday: WEEKDAYS[end.getUTCDay()],
  };
}

/**
 * Adds or subtracts days, weeks, months, or years from an ISO date with month-end clamping.
 */
export function addDurationToDate(
  startIso: string,
  amount: number,
  unit: DurationUnit,
  direction: DurationDirection
): AddDurationResult {
  const start = parseIsoDateUtc(startIso);
  if (!Number.isFinite(amount)) {
    throw new Error('Amount must be a finite number.');
  }

  const whole = Math.abs(Math.trunc(amount));
  const signed = direction === 'subtract' ? -whole : whole;

  let result: Date;
  if (unit === 'days') {
    result = addDaysUtc(start, signed);
  } else if (unit === 'weeks') {
    result = addDaysUtc(start, signed * 7);
  } else if (unit === 'months') {
    const totalMonths = start.getUTCFullYear() * 12 + start.getUTCMonth() + signed;
    const targetYear = Math.floor(totalMonths / 12);
    const targetMonth = ((totalMonths % 12) + 12) % 12;
    const clampedDay = Math.min(start.getUTCDate(), daysInUtcMonth(targetYear, targetMonth));
    result = new Date(Date.UTC(targetYear, targetMonth, clampedDay));
  } else {
    const targetYear = start.getUTCFullYear() + signed;
    const targetMonth = start.getUTCMonth();
    const clampedDay = Math.min(start.getUTCDate(), daysInUtcMonth(targetYear, targetMonth));
    result = new Date(Date.UTC(targetYear, targetMonth, clampedDay));
  }

  const yearStart = Date.UTC(result.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((result.getTime() - yearStart) / MS_PER_DAY) + 1;
  const weekday = WEEKDAYS[result.getUTCDay()];
  const formattedDate = `${MONTHS[result.getUTCMonth()]} ${result.getUTCDate()}, ${result.getUTCFullYear()}`;

  return {
    resultIso: formatIsoUtc(result),
    formattedDate,
    weekday,
    dayOfYear,
  };
}
