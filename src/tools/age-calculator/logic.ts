export interface AgeBreakdown {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  bornWeekday: string;
  daysUntilNextBirthday: number;
  nextBirthdayWeekday: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseYmd(dateStr: string): Date | null {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [y, m, d] = parts;
  return new Date(Date.UTC(y, m - 1, d));
}

export function calculateAge(dobStr: string, targetStr: string): AgeBreakdown {
  const dob = parseYmd(dobStr);
  const target = parseYmd(targetStr);
  if (!dob || !target) {
    throw new Error('Please enter valid dates.');
  }
  if (target.getTime() < dob.getTime()) {
    throw new Error('Target date must be on or after the date of birth.');
  }

  let years = target.getUTCFullYear() - dob.getUTCFullYear();
  let months = target.getUTCMonth() - dob.getUTCMonth();
  let days = target.getUTCDate() - dob.getUTCDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 0)
    ).getUTCDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const diffMs = target.getTime() - dob.getTime();
  const totalDays = Math.floor(diffMs / 86_400_000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;

  // Next birthday relative to target date
  let nextBdayYear = target.getUTCFullYear();
  let nextBday = new Date(Date.UTC(nextBdayYear, dob.getUTCMonth(), dob.getUTCDate()));
  if (nextBday.getTime() <= target.getTime()) {
    nextBdayYear += 1;
    nextBday = new Date(Date.UTC(nextBdayYear, dob.getUTCMonth(), dob.getUTCDate()));
  }
  const daysUntilNextBirthday = Math.round((nextBday.getTime() - target.getTime()) / 86_400_000);

  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours,
    bornWeekday: WEEKDAYS[dob.getUTCDay()],
    daysUntilNextBirthday,
    nextBirthdayWeekday: WEEKDAYS[nextBday.getUTCDay()],
  };
}
