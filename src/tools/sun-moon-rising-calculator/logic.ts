export type ZodiacElement = 'Fire' | 'Earth' | 'Air' | 'Water';
export type ZodiacModality = 'Cardinal' | 'Fixed' | 'Mutable';

export interface ZodiacSignInfo {
  index: number;
  name: string;
  symbol: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  ruler: string;
  dateRange: string;
  sunTrait: string;
  moonTrait: string;
  risingTrait: string;
}

export interface BirthCityPreset {
  id: string;
  label: string;
  lat: number;
  lon: number;
  utcOffset: number;
}

export interface PlacementResult {
  sign: ZodiacSignInfo;
  longitude: number; // 0..360 ecliptic degrees
  degreeInSign: number; // 0..30
  formattedDegree: string; // e.g. "14° 22'"
}

export interface BigThreeInput {
  birthDate: string; // YYYY-MM-DD
  birthTime?: string; // HH:MM (24h), omitted when timeUnknown is true
  timeUnknown?: boolean;
  utcOffsetHours: number; // e.g., -5 for EST, +5 for PKT, +5.5 for IST
  latitude: number; // -90..90
  longitude: number; // -180..180
}

export interface BigThreeResult {
  sun: PlacementResult;
  moon: PlacementResult;
  rising: PlacementResult | null;
  chartRuler: string | null;
  timeUnknown: boolean;
  moonDayRange: {
    startSign: ZodiacSignInfo;
    endSign: ZodiacSignInfo;
    changesDuringDay: boolean;
  };
  elementBalance: Record<ZodiacElement, number>;
  modalityBalance: Record<ZodiacModality, number>;
  julianDay: number;
  localSiderealHours: number | null;
  polarWarning: boolean;
}

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    index: 0,
    name: 'Aries',
    symbol: '♈',
    element: 'Fire',
    modality: 'Cardinal',
    ruler: 'Mars',
    dateRange: 'Mar 21 – Apr 19',
    sunTrait: 'Bold, pioneering, energetic, and driven to initiate new paths.',
    moonTrait: 'Direct, passionate emotional instincts that react fast and move forward quickly.',
    risingTrait: 'Projects confidence, immediacy, and an athletic, action-first presence.',
  },
  {
    index: 1,
    name: 'Taurus',
    symbol: '♉',
    element: 'Earth',
    modality: 'Fixed',
    ruler: 'Venus',
    dateRange: 'Apr 20 – May 20',
    sunTrait: 'Grounded, patient, loyal, and focused on tangible stability and craft.',
    moonTrait: 'Seeks emotional comfort through routine, sensory calm, and dependable bonds.',
    risingTrait: 'Comes across as calm, composed, approachable, and quietly resilient.',
  },
  {
    index: 2,
    name: 'Gemini',
    symbol: '♊',
    element: 'Air',
    modality: 'Mutable',
    ruler: 'Mercury',
    dateRange: 'May 21 – Jun 20',
    sunTrait: 'Curious, agile, communicative, and energized by ideas and conversation.',
    moonTrait: 'Processes feelings verbally and analytically, thriving on mental stimulation.',
    risingTrait: 'Appears witty, expressive, curious, and quick to connect in any room.',
  },
  {
    index: 3,
    name: 'Cancer',
    symbol: '♋',
    element: 'Water',
    modality: 'Cardinal',
    ruler: 'Moon',
    dateRange: 'Jun 21 – Jul 22',
    sunTrait: 'Protective, intuitive, deeply loyal, and rooted in home and belonging.',
    moonTrait: 'Rich emotional memory and strong empathy; values emotional safety above all.',
    risingTrait: 'Gives a warm, receptive, attentive first impression with a protective edge.',
  },
  {
    index: 4,
    name: 'Leo',
    symbol: '♌',
    element: 'Fire',
    modality: 'Fixed',
    ruler: 'Sun',
    dateRange: 'Jul 23 – Aug 22',
    sunTrait: 'Creative, generous, proud, and motivated to lead with warmth and originality.',
    moonTrait: 'Needs heartfelt appreciation, creative expression, and authentic loyalty.',
    risingTrait: 'Radiates natural charisma, dignity, and unmistakable presence on arrival.',
  },
  {
    index: 5,
    name: 'Virgo',
    symbol: '♍',
    element: 'Earth',
    modality: 'Mutable',
    ruler: 'Mercury',
    dateRange: 'Aug 23 – Sep 22',
    sunTrait: 'Analytical, practical, attentive to craft, and driven to improve systems.',
    moonTrait: 'Finds peace in order, usefulness, and solving problems thoughtfully.',
    risingTrait: 'Appears poised, observant, articulate, and detail-conscious from the start.',
  },
  {
    index: 6,
    name: 'Libra',
    symbol: '♎',
    element: 'Air',
    modality: 'Cardinal',
    ruler: 'Venus',
    dateRange: 'Sep 23 – Oct 22',
    sunTrait: 'Diplomatic, aesthetic, fair-minded, and energized by meaningful partnership.',
    moonTrait: 'Craves harmony, beauty, and balanced reciprocity in close relationships.',
    risingTrait: 'Projects charm, graciousness, social ease, and refined visual taste.',
  },
  {
    index: 7,
    name: 'Scorpio',
    symbol: '♏',
    element: 'Water',
    modality: 'Fixed',
    ruler: 'Pluto (traditional: Mars)',
    dateRange: 'Oct 23 – Nov 21',
    sunTrait: 'Focused, perceptive, resourceful, and drawn to depth and transformation.',
    moonTrait: 'Feels intensely and privately, valuing total trust and emotional honesty.',
    risingTrait: 'Projects magnetic composure, sharp observation, and quiet intensity.',
  },
  {
    index: 8,
    name: 'Sagittarius',
    symbol: '♐',
    element: 'Fire',
    modality: 'Mutable',
    ruler: 'Jupiter',
    dateRange: 'Nov 22 – Dec 21',
    sunTrait: 'Optimistic, exploratory, candid, and motivated by freedom and big-picture meaning.',
    moonTrait: 'Needs room to roam, learn, laugh, and stay inspired by future horizons.',
    risingTrait: 'Comes across as upbeat, open-minded, frank, and naturally adventurous.',
  },
  {
    index: 9,
    name: 'Capricorn',
    symbol: '♑',
    element: 'Earth',
    modality: 'Cardinal',
    ruler: 'Saturn',
    dateRange: 'Dec 22 – Jan 19',
    sunTrait: 'Disciplined, strategic, dependable, and built for long-term mastery.',
    moonTrait: 'Composed under pressure; shows care through reliability and steady effort.',
    risingTrait: 'Projects maturity, competence, self-control, and quiet authority.',
  },
  {
    index: 10,
    name: 'Aquarius',
    symbol: '♒',
    element: 'Air',
    modality: 'Fixed',
    ruler: 'Uranus (traditional: Saturn)',
    dateRange: 'Jan 20 – Feb 18',
    sunTrait: 'Independent, inventive, future-minded, and committed to original ideals.',
    moonTrait: 'Steps back to observe feelings objectively; treasures autonomy and community.',
    risingTrait: 'Appears distinctive, progressive, friendly yet delightfully unconventional.',
  },
  {
    index: 11,
    name: 'Pisces',
    symbol: '♓',
    element: 'Water',
    modality: 'Mutable',
    ruler: 'Neptune (traditional: Jupiter)',
    dateRange: 'Feb 19 – Mar 20',
    sunTrait: 'Imaginative, compassionate, artistic, and attuned to subtle currents.',
    moonTrait: 'Deeply empathetic and dreamy; recharges through art, quiet, and spiritual calm.',
    risingTrait: 'Projects gentleness, adaptability, soulful eyes, and creative sensitivity.',
  },
];

export const BIRTH_CITY_PRESETS: BirthCityPreset[] = [
  { id: 'nyc', label: 'New York, USA (UTC-5)', lat: 40.7128, lon: -74.006, utcOffset: -5 },
  { id: 'la', label: 'Los Angeles, USA (UTC-8)', lat: 34.0522, lon: -118.2437, utcOffset: -8 },
  { id: 'chicago', label: 'Chicago, USA (UTC-6)', lat: 41.8781, lon: -87.6298, utcOffset: -6 },
  { id: 'houston', label: 'Houston, USA (UTC-6)', lat: 29.7604, lon: -95.3698, utcOffset: -6 },
  { id: 'miami', label: 'Miami, USA (UTC-5)', lat: 25.7617, lon: -80.1918, utcOffset: -5 },
  { id: 'toronto', label: 'Toronto, Canada (UTC-5)', lat: 43.6532, lon: -79.3832, utcOffset: -5 },
  { id: 'vancouver', label: 'Vancouver, Canada (UTC-8)', lat: 49.2827, lon: -123.1207, utcOffset: -8 },
  { id: 'mexico', label: 'Mexico City, Mexico (UTC-6)', lat: 19.4326, lon: -99.1332, utcOffset: -6 },
  { id: 'sao-paulo', label: 'São Paulo, Brazil (UTC-3)', lat: -23.5505, lon: -46.6333, utcOffset: -3 },
  { id: 'buenos-aires', label: 'Buenos Aires, Argentina (UTC-3)', lat: -34.6037, lon: -58.3816, utcOffset: -3 },
  { id: 'london', label: 'London, UK (UTC+0)', lat: 51.5074, lon: -0.1278, utcOffset: 0 },
  { id: 'paris', label: 'Paris, France (UTC+1)', lat: 48.8566, lon: 2.3522, utcOffset: 1 },
  { id: 'berlin', label: 'Berlin, Germany (UTC+1)', lat: 52.52, lon: 13.405, utcOffset: 1 },
  { id: 'madrid', label: 'Madrid, Spain (UTC+1)', lat: 40.4168, lon: -3.7038, utcOffset: 1 },
  { id: 'rome', label: 'Rome, Italy (UTC+1)', lat: 41.9028, lon: 12.4964, utcOffset: 1 },
  { id: 'istanbul', label: 'Istanbul, Turkey (UTC+3)', lat: 41.0082, lon: 28.9784, utcOffset: 3 },
  { id: 'cairo', label: 'Cairo, Egypt (UTC+2)', lat: 30.0444, lon: 31.2357, utcOffset: 2 },
  { id: 'riyadh', label: 'Riyadh, Saudi Arabia (UTC+3)', lat: 24.7136, lon: 46.6753, utcOffset: 3 },
  { id: 'dubai', label: 'Dubai, UAE (UTC+4)', lat: 25.2048, lon: 55.2708, utcOffset: 4 },
  { id: 'karachi', label: 'Karachi, Pakistan (UTC+5)', lat: 24.8607, lon: 67.0011, utcOffset: 5 },
  { id: 'lahore', label: 'Lahore, Pakistan (UTC+5)', lat: 31.5204, lon: 74.3587, utcOffset: 5 },
  { id: 'islamabad', label: 'Islamabad, Pakistan (UTC+5)', lat: 33.6844, lon: 73.0479, utcOffset: 5 },
  { id: 'delhi', label: 'New Delhi, India (UTC+5.5)', lat: 28.6139, lon: 77.209, utcOffset: 5.5 },
  { id: 'mumbai', label: 'Mumbai, India (UTC+5.5)', lat: 19.076, lon: 72.8777, utcOffset: 5.5 },
  { id: 'bengaluru', label: 'Bengaluru, India (UTC+5.5)', lat: 12.9716, lon: 77.5946, utcOffset: 5.5 },
  { id: 'dhaka', label: 'Dhaka, Bangladesh (UTC+6)', lat: 23.8103, lon: 90.4125, utcOffset: 6 },
  { id: 'bangkok', label: 'Bangkok, Thailand (UTC+7)', lat: 13.7563, lon: 100.5018, utcOffset: 7 },
  { id: 'jakarta', label: 'Jakarta, Indonesia (UTC+7)', lat: -6.2088, lon: 106.8456, utcOffset: 7 },
  { id: 'singapore', label: 'Singapore (UTC+8)', lat: 1.3521, lon: 103.8198, utcOffset: 8 },
  { id: 'manila', label: 'Manila, Philippines (UTC+8)', lat: 14.5995, lon: 120.9842, utcOffset: 8 },
  { id: 'beijing', label: 'Beijing, China (UTC+8)', lat: 39.9042, lon: 116.4074, utcOffset: 8 },
  { id: 'tokyo', label: 'Tokyo, Japan (UTC+9)', lat: 35.6762, lon: 139.6503, utcOffset: 9 },
  { id: 'seoul', label: 'Seoul, South Korea (UTC+9)', lat: 37.5665, lon: 126.978, utcOffset: 9 },
  { id: 'sydney', label: 'Sydney, Australia (UTC+10)', lat: -33.8688, lon: 151.2093, utcOffset: 10 },
  { id: 'auckland', label: 'Auckland, New Zealand (UTC+12)', lat: -36.8485, lon: 174.7633, utcOffset: 12 },
  { id: 'lagos', label: 'Lagos, Nigeria (UTC+1)', lat: 6.5244, lon: 3.3792, utcOffset: 1 },
  { id: 'johannesburg', label: 'Johannesburg, South Africa (UTC+2)', lat: -26.2041, lon: 28.0473, utcOffset: 2 },
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function normalizeDegrees(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function formatZodiacDegree(degreeInSign: number): string {
  const whole = Math.floor(degreeInSign);
  const mins = Math.round((degreeInSign - whole) * 60);
  if (mins === 60) {
    return `${whole + 1}° 00'`;
  }
  return `${whole}° ${String(mins).padStart(2, '0')}'`;
}

export function longitudeToPlacement(longitudeDeg: number): PlacementResult {
  const norm = normalizeDegrees(longitudeDeg);
  const signIndex = Math.floor(norm / 30) % 12;
  const degreeInSign = norm - signIndex * 30;
  return {
    sign: ZODIAC_SIGNS[signIndex],
    longitude: norm,
    degreeInSign,
    formattedDegree: formatZodiacDegree(degreeInSign),
  };
}

/**
 * Converts a UTC calendar date + fractional UTC hours to Julian Day (Meeus Ch. 7).
 */
export function dateToJulianDay(year: number, month: number, day: number, utcHours: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utcHours / 24 +
    b -
    1524.5
  );
}

/**
 * Computes apparent tropical ecliptic longitude of the Sun (degrees, < 0.01° error).
 */
export function computeSunLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  const l0 = normalizeDegrees(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  const m = normalizeDegrees(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const mRad = m * DEG2RAD;
  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mRad) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * mRad) +
    0.000289 * Math.sin(3 * mRad);
  const omega = (125.04 - 1934.136 * t) * DEG2RAD;
  return normalizeDegrees(l0 + c - 0.00569 - 0.00478 * Math.sin(omega));
}

/**
 * Computes tropical ecliptic longitude of the Moon (Meeus Ch. 47 major terms, < 0.25° error).
 */
export function computeMoonLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  const t2 = t * t;
  const t3 = t2 * t;

  const lp = normalizeDegrees(218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841);
  const d = normalizeDegrees(297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868) * DEG2RAD;
  const m = normalizeDegrees(357.5291092 + 35999.0502909 * t - 0.0001536 * t2) * DEG2RAD;
  const mp = normalizeDegrees(134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699) * DEG2RAD;
  const f = normalizeDegrees(93.272095 + 483202.0175233 * t - 0.0036539 * t2) * DEG2RAD;

  const dl =
    6.288774 * Math.sin(mp) +
    1.274027 * Math.sin(2 * d - mp) +
    0.658314 * Math.sin(2 * d) +
    0.213618 * Math.sin(2 * mp) -
    0.185116 * Math.sin(m) -
    0.114332 * Math.sin(2 * f) +
    0.058793 * Math.sin(2 * d - 2 * mp) +
    0.057066 * Math.sin(2 * d - m - mp) +
    0.053322 * Math.sin(2 * d + mp) +
    0.045758 * Math.sin(2 * d - m) -
    0.040923 * Math.sin(m - mp) -
    0.03472 * Math.sin(d) -
    0.030383 * Math.sin(m + mp) +
    0.015327 * Math.sin(2 * d - 2 * f) -
    0.012528 * Math.sin(mp + 2 * f) +
    0.01098 * Math.sin(mp - 2 * f);

  return normalizeDegrees(lp + dl);
}

/**
 * Computes tropical Ascendant (Rising Sign) ecliptic longitude in degrees.
 * Latitude is clamped cleanly inside polar circles to prevent undefined horizon singularities.
 */
export function computeAscendantLongitude(
  jd: number,
  latitudeDeg: number,
  longitudeDeg: number
): { ascendantDeg: number; lstHours: number; polarWarning: boolean } {
  const t = (jd - 2451545.0) / 36525.0;
  const gmstDeg = normalizeDegrees(
    280.46061837 +
      360.98564736629 * (jd - 2451545.0) +
      0.000387933 * t * t -
      (t * t * t) / 38710000
  );
  const lstDeg = normalizeDegrees(gmstDeg + longitudeDeg);
  const epsDeg = 23.4392911 - 0.0130042 * t;

  const polarWarning = Math.abs(latitudeDeg) >= 66.4;
  const safeLat = Math.max(-66.4, Math.min(66.4, latitudeDeg));

  const lstRad = lstDeg * DEG2RAD;
  const epsRad = epsDeg * DEG2RAD;
  const latRad = safeLat * DEG2RAD;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascendantDeg = normalizeDegrees(Math.atan2(y, x) * RAD2DEG);

  return {
    ascendantDeg,
    lstHours: lstDeg / 15,
    polarWarning,
  };
}

function parseDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  return { year, month, day };
}

function parseTimeHours(timeStr?: string): number {
  if (!timeStr) return 12;
  const m = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!m) return 12;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return 12;
  return h + min / 60;
}

export function calculateBigThree(input: BigThreeInput): BigThreeResult | null {
  const parts = parseDateParts(input.birthDate);
  if (!parts) return null;

  const timeUnknown = Boolean(input.timeUnknown || !input.birthTime);
  const localHours = timeUnknown ? 12 : parseTimeHours(input.birthTime);
  const utcHours = localHours - input.utcOffsetHours;
  const jd = dateToJulianDay(parts.year, parts.month, parts.day, utcHours);

  const sun = longitudeToPlacement(computeSunLongitude(jd));
  const moon = longitudeToPlacement(computeMoonLongitude(jd));

  const jdDayStart = dateToJulianDay(parts.year, parts.month, parts.day, 0 - input.utcOffsetHours);
  const jdDayEnd = dateToJulianDay(parts.year, parts.month, parts.day, 23.98 - input.utcOffsetHours);
  const startSign = longitudeToPlacement(computeMoonLongitude(jdDayStart)).sign;
  const endSign = longitudeToPlacement(computeMoonLongitude(jdDayEnd)).sign;

  let rising: PlacementResult | null = null;
  let localSiderealHours: number | null = null;
  let polarWarning = false;

  if (!timeUnknown) {
    const asc = computeAscendantLongitude(jd, input.latitude, input.longitude);
    rising = longitudeToPlacement(asc.ascendantDeg);
    localSiderealHours = asc.lstHours;
    polarWarning = asc.polarWarning;
  }

  const elementBalance: Record<ZodiacElement, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modalityBalance: Record<ZodiacModality, number> = { Cardinal: 0, Fixed: 0, Mutable: 0 };

  const placements = [sun, moon, ...(rising ? [rising] : [])];
  for (const p of placements) {
    elementBalance[p.sign.element] += 1;
    modalityBalance[p.sign.modality] += 1;
  }

  return {
    sun,
    moon,
    rising,
    chartRuler: rising ? rising.sign.ruler : null,
    timeUnknown,
    moonDayRange: {
      startSign,
      endSign,
      changesDuringDay: startSign.index !== endSign.index,
    },
    elementBalance,
    modalityBalance,
    julianDay: jd,
    localSiderealHours,
    polarWarning,
  };
}
