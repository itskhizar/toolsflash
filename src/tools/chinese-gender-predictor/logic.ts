/**
 * Traditional Chinese Gender Predictor Calendar & Lunar Age Engine.
 * Uses native Intl Chinese Lunar Calendar (`u-ca-chinese`) with exact Lunar New Year
 * fallback table (1960–2035) to compute Chinese Lunar Age (Xusui) and Lunar Conception Month (1–12),
 * then maps onto the classic Qing Dynasty 18–45 × 1–12 gender chart.
 * Provided strictly for cultural interest and entertainment (~50% scientific accuracy).
 */

export type GenderPrediction = 'Boy' | 'Girl';

export interface LunarDateInfo {
  gregorianIso: string;
  lunarYear: number; // Gregorian-aligned Chinese lunar year (e.g., Jan 2027 before CNY = 2026)
  lunarMonth: number; // 1..12
  lunarDay: number; // 1..30
  isLeapMonth: boolean;
}

export interface GenderPredictionResult {
  prediction: GenderPrediction;
  lunarAge: number;
  clampedLunarAge: number;
  westernAge: number;
  lunarConceptionMonth: number;
  birthLunar: LunarDateInfo;
  conceptionLunar: LunarDateInfo;
  conceptionIso: string;
  outOfChartRange: boolean;
}

/**
 * Classic Traditional Chinese Gender Chart (Ages 18–45, Lunar Months 1–12).
 * 'B' = Boy, 'G' = Girl.
 */
export const CHINESE_GENDER_CHART: Record<number, readonly ('B' | 'G')[]> = {
  18: ['G', 'B', 'G', 'B', 'B', 'B', 'B', 'B', 'B', 'B', 'B', 'B'],
  19: ['B', 'G', 'B', 'G', 'G', 'B', 'B', 'B', 'B', 'B', 'G', 'G'],
  20: ['G', 'B', 'G', 'B', 'B', 'B', 'B', 'B', 'B', 'G', 'B', 'B'],
  21: ['B', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G'],
  22: ['G', 'B', 'B', 'G', 'B', 'G', 'G', 'B', 'G', 'G', 'G', 'G'],
  23: ['B', 'B', 'G', 'B', 'B', 'G', 'B', 'G', 'B', 'B', 'B', 'G'],
  24: ['B', 'G', 'B', 'B', 'G', 'B', 'B', 'G', 'G', 'G', 'G', 'G'],
  25: ['G', 'B', 'B', 'G', 'G', 'B', 'G', 'B', 'B', 'B', 'B', 'B'],
  26: ['B', 'G', 'B', 'G', 'G', 'B', 'G', 'B', 'G', 'G', 'G', 'G'],
  27: ['G', 'B', 'G', 'B', 'G', 'G', 'B', 'B', 'B', 'B', 'G', 'B'],
  28: ['B', 'G', 'B', 'G', 'G', 'G', 'B', 'B', 'B', 'B', 'G', 'G'],
  29: ['G', 'B', 'G', 'G', 'B', 'B', 'B', 'B', 'B', 'G', 'G', 'G'],
  30: ['B', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'B', 'B'],
  31: ['B', 'G', 'B', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'B'],
  32: ['B', 'G', 'B', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'B'],
  33: ['G', 'B', 'G', 'B', 'G', 'G', 'G', 'B', 'G', 'G', 'G', 'B'],
  34: ['B', 'G', 'B', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'B', 'B'],
  35: ['B', 'B', 'G', 'B', 'G', 'G', 'G', 'B', 'G', 'G', 'B', 'B'],
  36: ['G', 'B', 'B', 'G', 'B', 'G', 'G', 'G', 'B', 'B', 'B', 'B'],
  37: ['B', 'G', 'B', 'B', 'G', 'B', 'G', 'B', 'G', 'B', 'G', 'B'],
  38: ['G', 'B', 'G', 'B', 'B', 'G', 'B', 'G', 'B', 'G', 'B', 'G'],
  39: ['B', 'G', 'B', 'B', 'B', 'G', 'G', 'B', 'G', 'B', 'G', 'G'],
  40: ['G', 'B', 'G', 'B', 'G', 'B', 'B', 'G', 'B', 'G', 'B', 'G'],
  41: ['B', 'G', 'B', 'G', 'B', 'G', 'B', 'B', 'G', 'B', 'G', 'B'],
  42: ['G', 'B', 'G', 'B', 'G', 'B', 'G', 'B', 'B', 'G', 'B', 'G'],
  43: ['B', 'G', 'B', 'G', 'B', 'G', 'B', 'G', 'B', 'B', 'B', 'B'],
  44: ['B', 'B', 'G', 'B', 'B', 'B', 'G', 'B', 'G', 'B', 'G', 'G'],
  45: ['G', 'B', 'B', 'G', 'G', 'G', 'B', 'G', 'B', 'G', 'B', 'B'],
};

export const CHART_AGES = Object.keys(CHINESE_GENDER_CHART).map(Number);

export const LUNAR_MONTH_LABELS = [
  'Month 1',
  'Month 2',
  'Month 3',
  'Month 4',
  'Month 5',
  'Month 6',
  'Month 7',
  'Month 8',
  'Month 9',
  'Month 10',
  'Month 11',
  'Month 12',
] as const;

// Exact Chinese New Year Gregorian dates (1970–2035) for rock-solid lunar year boundary checks
const CNY_DATES: Record<number, string> = {
  1970: '1970-02-06', 1971: '1971-01-27', 1972: '1972-02-15', 1973: '1973-02-03',
  1974: '1974-01-23', 1975: '1975-02-11', 1976: '1976-01-31', 1977: '1977-02-18',
  1978: '1978-02-07', 1979: '1979-01-28', 1980: '1980-02-16', 1981: '1981-02-05',
  1982: '1982-01-25', 1983: '1983-02-13', 1984: '1984-02-02', 1985: '1985-02-20',
  1986: '1986-02-09', 1987: '1987-01-29', 1988: '1988-02-17', 1989: '1989-02-06',
  1990: '1990-01-27', 1991: '1991-02-15', 1992: '1992-02-04', 1993: '1993-01-23',
  1994: '1994-02-10', 1995: '1995-01-31', 1996: '1996-02-19', 1997: '1997-02-07',
  1998: '1998-01-28', 1999: '1999-02-16', 2000: '2000-02-05', 2001: '2001-01-24',
  2002: '2002-02-12', 2003: '2003-02-01', 2004: '2004-01-22', 2005: '2005-02-09',
  2006: '2006-01-29', 2007: '2007-02-18', 2008: '2008-02-07', 2009: '2009-01-26',
  2010: '2010-02-14', 2011: '2011-02-03', 2012: '2012-01-23', 2013: '2013-02-10',
  2014: '2014-01-31', 2015: '2015-02-19', 2016: '2016-02-08', 2017: '2017-01-28',
  2018: '2018-02-16', 2019: '2019-02-05', 2020: '2020-01-25', 2021: '2021-02-12',
  2022: '2022-02-01', 2023: '2023-01-22', 2024: '2024-02-10', 2025: '2025-01-29',
  2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13',
  2030: '2030-02-03', 2031: '2031-01-23', 2032: '2032-02-11', 2033: '2033-01-31',
  2034: '2034-02-19', 2035: '2035-02-08',
};

export function gregorianToChineseLunar(isoDate: string): LunarDateInfo {
  const safeIso = /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : '1995-03-15';
  const [y, m, d] = safeIso.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

  // Determine exact lunar year via CNY boundary (handles Jan/Feb dates cleanly)
  const cnyThisYear = CNY_DATES[y];
  let lunarYear = y;
  if (cnyThisYear && safeIso < cnyThisYear) {
    lunarYear = y - 1;
  }

  try {
    const fmt = new Intl.DateTimeFormat('en-US-u-ca-chinese', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const parts = fmt.formatToParts(utcDate);
    const rawMonth = parts.find((p) => p.type === 'month')?.value || '1';
    const rawDay = parts.find((p) => p.type === 'day')?.value || '1';
    const isLeapMonth = /bis|leap/i.test(rawMonth);
    const parsedMonth = parseInt(rawMonth.replace(/[^0-9]/g, ''), 10);
    const parsedDay = parseInt(rawDay.replace(/[^0-9]/g, ''), 10);
    const lunarMonth = Number.isFinite(parsedMonth) ? Math.max(1, Math.min(12, parsedMonth)) : m;
    const lunarDay = Number.isFinite(parsedDay) ? Math.max(1, Math.min(30, parsedDay)) : d;

    // Cross-check lunarYear when outside our CNY lookup table
    if (!cnyThisYear && m <= 2 && lunarMonth >= 11) {
      lunarYear = y - 1;
    }

    return {
      gregorianIso: safeIso,
      lunarYear,
      lunarMonth,
      lunarDay,
      isLeapMonth,
    };
  } catch {
    return {
      gregorianIso: safeIso,
      lunarYear,
      lunarMonth: m,
      lunarDay: d,
      isLeapMonth: false,
    };
  }
}

export function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

export function estimateConceptionFromDueDate(dueDateIso: string): string {
  // Standard clinical gestational duration from conception to EDD is 266 days (38 weeks)
  return addDaysIso(dueDateIso, -266);
}

export function estimateConceptionFromLmp(lmpIso: string): string {
  // Standard ovulation/conception estimate is ~14 days after Last Menstrual Period
  return addDaysIso(lmpIso, 14);
}

export function lookupChineseGenderChart(lunarAge: number, lunarMonth: number): GenderPrediction {
  const age = Math.max(18, Math.min(45, Math.round(lunarAge)));
  const monthIdx = Math.max(0, Math.min(11, Math.round(lunarMonth) - 1));
  const code = CHINESE_GENDER_CHART[age]?.[monthIdx] ?? 'G';
  return code === 'B' ? 'Boy' : 'Girl';
}

export function calculateWesternAge(birthIso: string, onDateIso: string): number {
  const [by, bm, bd] = birthIso.split('-').map(Number);
  const [cy, cm, cd] = onDateIso.split('-').map(Number);
  let age = cy - by;
  if (cm < bm || (cm === bm && cd < bd)) age -= 1;
  return Math.max(0, age);
}

export function predictChineseGender(
  motherBirthIso: string,
  conceptionIso: string
): GenderPredictionResult {
  const birthLunar = gregorianToChineseLunar(motherBirthIso);
  const conceptionLunar = gregorianToChineseLunar(conceptionIso);

  // Traditional Chinese Lunar Age (Xusui): starts at 1 at birth and increments every Lunar New Year
  const lunarAge = conceptionLunar.lunarYear - birthLunar.lunarYear + 1;
  const clampedLunarAge = Math.max(18, Math.min(45, lunarAge));
  const outOfChartRange = lunarAge < 18 || lunarAge > 45;
  const westernAge = calculateWesternAge(motherBirthIso, conceptionIso);
  const prediction = lookupChineseGenderChart(clampedLunarAge, conceptionLunar.lunarMonth);

  return {
    prediction,
    lunarAge,
    clampedLunarAge,
    westernAge,
    lunarConceptionMonth: conceptionLunar.lunarMonth,
    birthLunar,
    conceptionLunar,
    conceptionIso,
    outOfChartRange,
  };
}
