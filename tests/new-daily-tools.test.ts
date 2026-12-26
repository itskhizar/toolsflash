import { describe, expect, it } from 'vitest';
import {
  aliasesToCsv,
  generateGmailDotAliases,
  generatePlusAliases,
  generateRandomPrivacyAliases,
  parseEmailInput,
} from '@/tools/email-alias-generator/logic';
import { cToF, describeWeatherCode, formatTemp, kmhToMph } from '@/tools/weather-forecast/logic';
import {
  buildMeetingScheduleText,
  formatTimeInZone,
  WORLD_CITIES,
  zonedWallTimeToUtc,
} from '@/tools/world-clock-timezone-converter/logic';

describe('New Daily Browser Tools: Email Alias, Weather Forecast & World Clock', () => {
  it('generates plus, dot, and random privacy aliases locally without servers', () => {
    const parsed = parseEmailInput('Alex.Rivera+old@gmail.com');
    expect(parsed.valid).toBe(true);
    expect(parsed.localPart).toBe('alex.rivera');
    expect(parsed.isGmail).toBe(true);

    const plus = generatePlusAliases('alex.rivera@gmail.com', ['Shopping', 'Trials']);
    expect(plus.map((p) => p.alias)).toEqual([
      'alex.rivera+shopping@gmail.com',
      'alex.rivera+trials@gmail.com',
    ]);

    const dots = generateGmailDotAliases('alexrivera@gmail.com', 5);
    expect(dots).toHaveLength(5);
    expect(dots[0].alias).toContain('@gmail.com');

    const randoms = generateRandomPrivacyAliases('alex@outlook.com', 'shop', 4);
    expect(randoms).toHaveLength(4);
    expect(randoms[0].alias).toMatch(/^alex\+shop-[a-z0-9]{5}@outlook\.com$/);
    expect(aliasesToCsv(plus)).toContain('Alias,Label,Type');
  });

  it('converts temperatures, wind speed, and WMO weather codes cleanly', () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(formatTemp(25, 'C')).toBe('25°C');
    expect(formatTemp(25, 'F')).toBe('77°F');
    expect(Math.round(kmhToMph(100))).toBe(62);
    expect(describeWeatherCode(0).label).toBe('Clear Sky');
    expect(describeWeatherCode(95).label).toBe('Thunderstorm');
  });

  it('formats live city time zones and converts meeting times accurately', () => {
    const instant = zonedWallTimeToUtc('2026-06-15', '12:00', 'UTC');
    const utcFmt = formatTimeInZone(instant, 'UTC', true);
    expect(utcFmt.time).toContain('12:00');
    const schedule = buildMeetingScheduleText(instant, WORLD_CITIES.slice(0, 3), true);
    expect(schedule).toContain('New York');
    expect(schedule).toContain('London');
  });
});
