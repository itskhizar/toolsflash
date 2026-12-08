import type { ToolConfig } from '@/lib/tool-types';

export const dateDifferenceCalculatorConfig: ToolConfig = {
  slug: 'date-difference-calculator',
  name: 'Date Difference Calculator',
  category: 'calculator',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'Date Difference Calculator - Days & Workdays | ToolsFlash',
  seoDescription:
    'Count exact years, months, calendar days, weeks, hours, and Mon-Fri business days between two dates, or add and subtract duration in your browser.',
  h1: 'Date Difference & Business Days Calculator',
  intro:
    'Date Difference Calculator measures exact spans between any two calendar dates in years, months, weeks, hours, and weekdays, and lets you add or subtract days, weeks, months, or years from any start date.',
  shortDescription: 'Count exact days, weeks, and Mon–Fri workdays or add/subtract calendar durations.',
  icon: 'date-diff',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'UtilitiesApplication',
  howTo: [
    'Choose either the Between Two Dates tab or the Add / Subtract Days tab at the top of the calculator.',
    'Pick your Start Date and End Date—and optionally check Include End Date when both endpoints count as full days.',
    'Read the exact years, months, days, weeks, hours, Mon–Fri business days, and weekend days immediately.',
    'In the Add / Subtract tab, enter any number of days, weeks, months, or years to reveal the exact target date and weekday.',
  ],
  whyUse: [
    'Uses strict UTC calendar arithmetic so daylight saving time transitions never produce off-by-one day errors.',
    'Separates Monday through Friday business days from Saturday and Sunday weekend days automatically for project timelines.',
    'Handles leap years and month-end clamping cleanly when adding months or years to dates like January 31 or February 29.',
    'Runs completely offline inside your browser tab so contract dates, travel schedules, and HR milestones stay private.',
  ],
  tips: [
    'Check Include End Date when calculating paid leave, hotel conference schedules, or billing cycles where both start and end dates are active.',
    'Use the Add / Subtract Days tab to determine exact 30-, 60-, or 90-day notice deadlines, invoice due dates, or warranty expirations.',
    'If you accidentally enter an earlier End Date than Start Date, click Swap Dates or read the automatically computed absolute span.',
  ],
  privacyNote:
    'Date Difference Calculator runs all Gregorian calendar calculations locally in TypeScript inside your browser tab. No dates, schedules, or timelines leave your device.',
  limitations: [
    'Business-day counts exclude Saturdays and Sundays only and do not subtract regional public or bank holidays.',
    'Calculates whole calendar days using the modern Gregorian calendar without time-of-day hours, minutes, or timezone offsets.',
    'Historical dates prior to local Gregorian calendar adoption may differ from older Julian calendar records.',
  ],
  faq: [
    {
      q: 'What does the Include End Date checkbox change?',
      a: 'Checking Include End Date adds one day to the interval so both the starting date and ending date are counted—for example, Monday to Friday becomes 5 days instead of 4.',
    },
    {
      q: 'How are business days calculated between two dates?',
      a: 'The calculator counts every Monday through Friday inside the selected date span while tallying Saturdays and Sundays separately as weekend days.',
    },
    {
      q: 'What happens if I add one month to January 31?',
      a: 'ToolsFlash clamps month-end dates to the final valid day of the destination month, so adding one month to January 31 lands cleanly on February 28 (or February 29 in a leap year).',
    },
    {
      q: 'Why does daylight saving time never cause a 23-hour day error here?',
      a: 'All date parsing and day subtraction use UTC calendar dates rather than local clock timestamps, ensuring exact whole-day accuracy across every season and timezone.',
    },
  ],
  related: ['age-calculator', 'loan-emi-calculator', 'gpa-calculator', 'percentage-calculator'],
  keywords: [
    'date difference calculator',
    'days between dates',
    'business days calculator',
    'add days to date',
  ],
};
