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
import { assessPoshanGrowth, evaluateMuac } from '@/tools/poshan-calculator/logic';
import {
  estimateConceptionFromDueDate,
  gregorianToChineseLunar,
  predictChineseGender,
} from '@/tools/chinese-gender-predictor/logic';
import {
  getLocalizedToolPath,
  getToolAlternates,
  LOCALIZED_TOOLS,
  LOCALE_META,
} from '@/data/i18n-tools';
import { poshanCalculatorConfig } from '@/tools/poshan-calculator/config';
import { chineseGenderPredictorConfig } from '@/tools/chinese-gender-predictor/config';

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

  it('evaluates WHO 2006 child growth Z-scores, SAM/MAM, and MUAC in Poshan Calculator', () => {
    const healthy = assessPoshanGrowth({
      gender: 'boy',
      ageMonths: 24,
      weightKg: 12.15,
      heightCm: 87.1,
      muacCm: 14.2,
    });
    expect(Math.abs(healthy.waz.zScore)).toBeLessThan(0.2);
    expect(Math.abs(healthy.haz.zScore)).toBeLessThan(0.2);
    expect(healthy.overallLevel).toBe('normal');
    expect(healthy.muac?.status).toBe('Normal MUAC');

    const sam = assessPoshanGrowth({
      gender: 'girl',
      ageMonths: 24,
      weightKg: 7.4,
      heightCm: 85.0,
      muacCm: 11.1,
    });
    expect(sam.whz.zScore).toBeLessThan(-3);
    expect(sam.whz.status).toContain('SAM');
    expect(sam.overallLevel).toBe('severe');
    expect(evaluateMuac(12.0, 24)?.status).toContain('MAM');
  });

  it('converts Gregorian dates to Chinese Lunar Age and predicts from the 18–45 chart', () => {
    // Jan 15, 2027 is before CNY (Feb 6, 2027) -> lunar year 2026
    const beforeCny = gregorianToChineseLunar('2027-01-15');
    expect(beforeCny.lunarYear).toBe(2026);
    const afterCny = gregorianToChineseLunar('2027-02-10');
    expect(afterCny.lunarYear).toBe(2027);

    const pred = predictChineseGender('1995-03-15', '2027-03-15');
    expect(pred.lunarAge).toBe(33);
    expect(['Boy', 'Girl']).toContain(pred.prediction);
    expect(estimateConceptionFromDueDate('2027-06-08')).toBe('2026-09-15');
  });

  it('builds bidirectional multilingual hreflang alternates and RTL metadata cleanly', () => {
    expect(LOCALIZED_TOOLS.length).toBeGreaterThanOrEqual(8);
    const poshanAlts = getToolAlternates(poshanCalculatorConfig);
    expect(poshanAlts.map((a) => a.hreflang)).toEqual(['en', 'hi', 'ur', 'es']);
    expect(getLocalizedToolPath('hi', poshanCalculatorConfig)).toBe('/hi/calculators/poshan-calculator');

    const cgpAlts = getToolAlternates(chineseGenderPredictorConfig);
    expect(cgpAlts.map((a) => a.hreflang)).toEqual(['en', 'es', 'pt', 'hi', 'ar', 'ur']);
    expect(LOCALE_META.ar.dir).toBe('rtl');
    expect(LOCALE_META.ur.dir).toBe('rtl');
    expect(LOCALE_META.hi.dir).toBe('ltr');
  });
});
