import type { ToolConfig } from '@/lib/tool-types';

export const timeToDaysConverterConfig: ToolConfig = {
  slug: 'time-to-days-converter',
  name: 'Time to Days Converter',
  category: 'calculator',
  badge: 'Time',
  privacyBadge: 'Calculated in your browser - zero uploads',
  seoTitle: 'Time to Days & Days to Time Converter | ToolsFlash',
  seoDescription:
    'Convert hours, minutes, and seconds into calendar days or workdays, or turn decimal days into exact hours, minutes, and seconds instantly in your browser.',
  h1: 'Time to Days & Days to Time Converter',
  intro:
    'Convert hours, minutes, and seconds into exact calendar days, 8-hour workdays, and weeks—or reverse-convert days into hours, minutes, seconds, and milliseconds.',
  shortDescription: 'Convert hours/minutes/seconds to days and workdays, or days back to time.',
  icon: 'unit',
  howTo: [
    'Select either "Time -> Days" (hours, minutes, seconds to days) or "Days -> Time" (decimal days to hours, minutes, and seconds).',
    'Type your duration or click one of the quick presets such as 48 hrs, 100 hrs, 7 days, or 30 days.',
    'Adjust the Hours per Workday field (default 8 hours) if you are estimating sprint capacity, shifts, or billing days.',
    'Copy the formatted summary with one click for timesheets, project schedules, or SLA calculations.',
  ],
  whyUse: [
    'Shows both standard 24-hour calendar days and customizable 8-hour workdays side by side for effortless project planning.',
    'Handles fractional inputs cleanly, turning decimals like 2.75 days into exact days, hours, minutes, and seconds.',
    'Outputs total hours, minutes, seconds, and milliseconds instantly for engineering timeouts, TTLs, and cache headers.',
    'Runs 100% locally in your browser with zero page reloads, popups, or signup gates.',
  ],
  tips: [
    'Developers setting HTTP Cache-Control max-age or JWT expiry can switch to Days -> Time to copy exact seconds in one click.',
    'When estimating freelance or agency delivery timelines, set Hours per Workday to 6 or 7 to reflect realistic focused hours.',
    'Need the exact day count between two specific calendar dates? Pair this tool with our Date Difference Calculator.',
  ],
  privacyNote:
    'Time to Days Converter runs pure arithmetic inside your browser. No schedule numbers or usage inputs are sent to any remote server.',
  limitations: [
    'Average months use the standard Gregorian mean of 30.4375 days rather than specific 28-, 30-, or 31-day calendar months.',
    'Does not account for daylight saving time transitions or public holidays; use Date Difference Calculator for exact calendar spans.',
    'Extremely large values above 10 million days may lose sub-second precision due to standard JavaScript floating-point limits.',
  ],
  faq: [
    {
      q: 'How many days is 100 hours?',
      a: '100 hours equals 4.1667 calendar days (4 days and 4 hours). Measured in standard 8-hour workdays, 100 hours equals 12.5 workdays.',
    },
    {
      q: 'How do I convert decimal days like 2.5 days into hours and minutes?',
      a: 'Switch to the "Days -> Time" tab and enter 2.5. The converter shows 60 total hours, 3,600 minutes, 216,000 seconds, and the exact breakdown of 2 days and 12 hours.',
    },
    {
      q: 'How many seconds are in 30 days?',
      a: '30 full calendar days equal 720 hours, 43,200 minutes, and exactly 2,592,000 seconds—useful for cookie Max-Age and cache TTL settings.',
    },
    {
      q: 'What is the difference between calendar days and workdays here?',
      a: 'Calendar days divide total hours by 24, whereas workdays divide total hours by your customizable Hours per Workday setting (default 8 hours).',
    },
  ],
  related: ['date-difference-calculator', 'unit-converter', 'salary-to-hourly-calculator', 'age-calculator'],
  keywords: [
    'time to days converter',
    'days to hours minutes seconds',
    'hours to workdays calculator',
    'convert decimal days to time',
  ],
};
