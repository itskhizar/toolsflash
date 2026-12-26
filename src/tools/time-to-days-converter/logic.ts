export interface TimeToDaysInput {
  hours: number;
  minutes: number;
  seconds: number;
  workHoursPerDay?: number;
}

export interface TimeToDaysResult {
  decimalDays: number;
  workdays: number;
  weeks: number;
  months: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  breakdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
}

export interface DaysToTimeInput {
  days: number;
  workHoursPerDay?: number;
}

export interface DaysToTimeResult {
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  totalMilliseconds: number;
  weeks: number;
  workHours: number;
  breakdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
}

function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

function splitSeconds(totalSec: number) {
  const safe = Math.max(0, Math.round(totalSec));
  const days = Math.floor(safe / 86400);
  const remAfterDays = safe % 86400;
  const hours = Math.floor(remAfterDays / 3600);
  const remAfterHours = remAfterDays % 3600;
  const minutes = Math.floor(remAfterHours / 60);
  const seconds = remAfterHours % 60;
  return { days, hours, minutes, seconds };
}

export function convertTimeToDays(input: TimeToDaysInput): TimeToDaysResult {
  const h = Math.max(0, Number.isFinite(input.hours) ? input.hours : 0);
  const m = Math.max(0, Number.isFinite(input.minutes) ? input.minutes : 0);
  const s = Math.max(0, Number.isFinite(input.seconds) ? input.seconds : 0);
  const workHours = Math.max(1, Math.min(24, input.workHoursPerDay || 8));

  const totalSeconds = h * 3600 + m * 60 + s;
  const totalMinutes = totalSeconds / 60;
  const totalHours = totalSeconds / 3600;
  const decimalDays = totalHours / 24;

  return {
    decimalDays: round4(decimalDays),
    workdays: round4(totalHours / workHours),
    weeks: round4(decimalDays / 7),
    months: round4(decimalDays / 30.4375),
    totalHours: round4(totalHours),
    totalMinutes: round4(totalMinutes),
    totalSeconds: Math.round(totalSeconds),
    breakdown: splitSeconds(totalSeconds),
  };
}

export function convertDaysToTime(input: DaysToTimeInput): DaysToTimeResult {
  const days = Math.max(0, Number.isFinite(input.days) ? input.days : 0);
  const workHours = Math.max(1, Math.min(24, input.workHoursPerDay || 8));

  const totalHours = days * 24;
  const totalMinutes = totalHours * 60;
  const totalSeconds = totalMinutes * 60;

  return {
    totalHours: round4(totalHours),
    totalMinutes: round4(totalMinutes),
    totalSeconds: Math.round(totalSeconds),
    totalMilliseconds: Math.round(totalSeconds * 1000),
    weeks: round4(days / 7),
    workHours: round4(days * workHours),
    breakdown: splitSeconds(totalSeconds),
  };
}
