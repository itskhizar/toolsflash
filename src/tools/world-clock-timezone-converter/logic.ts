export interface CityZone {
  id: string;
  city: string;
  country: string;
  timeZone: string;
}

export const WORLD_CITIES: CityZone[] = [
  { id: 'nyc', city: 'New York', country: 'USA', timeZone: 'America/New_York' },
  { id: 'lax', city: 'Los Angeles', country: 'USA', timeZone: 'America/Los_Angeles' },
  { id: 'lon', city: 'London', country: 'UK', timeZone: 'Europe/London' },
  { id: 'par', city: 'Paris', country: 'France', timeZone: 'Europe/Paris' },
  { id: 'dxb', city: 'Dubai', country: 'UAE', timeZone: 'Asia/Dubai' },
  { id: 'khi', city: 'Karachi / Lahore', country: 'Pakistan', timeZone: 'Asia/Karachi' },
  { id: 'del', city: 'New Delhi', country: 'India', timeZone: 'Asia/Kolkata' },
  { id: 'sin', city: 'Singapore', country: 'Singapore', timeZone: 'Asia/Singapore' },
  { id: 'tyo', city: 'Tokyo', country: 'Japan', timeZone: 'Asia/Tokyo' },
  { id: 'syd', city: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney' },
  { id: 'tor', city: 'Toronto', country: 'Canada', timeZone: 'America/Toronto' },
  { id: 'chi', city: 'Chicago', country: 'USA', timeZone: 'America/Chicago' },
  { id: 'ber', city: 'Berlin', country: 'Germany', timeZone: 'Europe/Berlin' },
  { id: 'ist', city: 'Istanbul', country: 'Turkey', timeZone: 'Europe/Istanbul' },
  { id: 'ruh', city: 'Riyadh', country: 'Saudi Arabia', timeZone: 'Asia/Riyadh' },
  { id: 'hkg', city: 'Hong Kong', country: 'China', timeZone: 'Asia/Hong_Kong' },
  { id: 'sel', city: 'Seoul', country: 'South Korea', timeZone: 'Asia/Seoul' },
  { id: 'utc', city: 'UTC (Universal)', country: 'Global', timeZone: 'UTC' },
];

export interface FormattedZoneTime {
  time: string;
  date: string;
  offset: string;
  hour24: number;
  isDaytime: boolean;
}

export function formatTimeInZone(date: Date, timeZone: string, use24Hour: boolean): FormattedZoneTime {
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
  }).format(date);

  const dateStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);

  const offsetParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);
  const offset = offsetParts.find((p) => p.type === 'timeZoneName')?.value ?? 'UTC';

  const hourParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  }).formatToParts(date);
  const hour24 = Number(hourParts.find((p) => p.type === 'hour')?.value ?? '12') % 24;

  return {
    time,
    date: dateStr,
    offset,
    hour24,
    isDaytime: hour24 >= 6 && hour24 < 19,
  };
}

/**
 * Converts a wall-clock date/time string ("YYYY-MM-DD", "HH:MM") interpreted in `sourceTimeZone`
 * into an exact UTC Date instant without external libraries.
 */
export function zonedWallTimeToUtc(dateStr: string, timeStr: string, sourceTimeZone: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) {
    return new Date();
  }
  const naiveUtcMs = Date.UTC(y, m - 1, d, hh, mm, 0);
  const probe = new Date(naiveUtcMs);

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: sourceTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(probe);

  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? '0');
  const renderedMs = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  const offsetMs = renderedMs - naiveUtcMs;
  return new Date(naiveUtcMs - offsetMs);
}

export function buildMeetingScheduleText(
  meetingDate: Date,
  cities: CityZone[],
  use24Hour: boolean
): string {
  return cities
    .map((c) => {
      const f = formatTimeInZone(meetingDate, c.timeZone, use24Hour);
      return `${c.city} (${f.offset}): ${f.date}, ${f.time}`;
    })
    .join('\n');
}
