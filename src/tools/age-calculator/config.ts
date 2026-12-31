import type { ToolConfig } from '@/lib/tool-types';

export const ageCalculatorConfig: ToolConfig = {
  slug: 'age-calculator',
  name: 'Age Calculator',
  category: 'calculator',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'Age Calculator Free - Years, Months & Days | ToolsFlash',
  seoDescription:
    'Calculate your exact age in years, months, weeks, days, and hours plus next birthday countdown and day of week born. Works for any past or future date.',
  h1: 'Exact Age Calculator',
  intro:
    'Age Calculator finds exact chronological age in years, months, and days plus next-birthday countdowns for any target date, in your browser.',
  shortDescription: 'Exact age in years, months, days, weeks, and next birthday countdown.',
  icon: 'age',
  howTo: [
    'Select your Date of Birth using the calendar picker.',
    'Keep "Calculate Age On" set to today—or pick any past or future cutoff date.',
    'Read your exact age breakdown in years, months, and days immediately.',
    'Inspect additional milestones including total weeks and days lived, weekday born, and next birthday countdown.',
  ],
  whyUse: [
    'Handles leap years and varying 28-, 29-, 30-, and 31-day calendar months accurately to the single day.',
    'Lets you compute exact age on any future or historical cutoff date for school, visa, sports, or retirement forms.',
    'Displays total months, weeks, days, and hours lived alongside your day of birth and birthday countdown.',
    'Runs strictly inside your browser so your birth date is never logged or shared.',
  ],
  tips: [
    'Change the "Calculate Age On" date to an application deadline to verify exact eligibility age for exams, admissions, or sports leagues.',
    'Check total days lived to spot fun personal milestones such as your 10,000th day alive.',
    'For February 29 leap-year birthdays, test non-leap target years to check how your exact day count advances.',
  ],
  privacyNote:
    'Age Calculator runs all calendar arithmetic locally inside your browser tab. Your date of birth is never sent to or stored on ToolsFlash servers.',
  limitations: [
    'Uses the modern Gregorian calendar; dates prior to Gregorian calendar adoption may differ from historical Julian records.',
    'Target date must be on or after the entered birth date to compute a valid chronological age.',
    'Calculates whole calendar days based on your local device timezone rather than exact birth hour and minute.',
  ],
  faq: [
    {
      q: 'Does the age calculator account for leap years and varying month lengths?',
      a: 'Yes. ToolsFlash uses exact calendar month arithmetic and real leap-year day counts (28, 29, 30, and 31 days) so your chronological age is accurate to the single day.',
    },
    {
      q: 'Can I calculate how old I will be on a specific future date?',
      a: 'Yes. Change the "Calculate Age On" date to any future date—useful for checking retirement eligibility, visa cutoffs, or school enrollment ages.',
    },
    {
      q: 'What day of the week was I born on?',
      a: 'As soon as you enter your birth date, ToolsFlash displays the exact day of the week (Monday through Sunday) you were born.',
    },
    {
      q: 'Is my date of birth stored anywhere?',
      a: 'Never. All date math runs locally inside your browser tab.',
    },
  ],
  related: [
    'sun-moon-rising-calculator',
    'chinese-gender-predictor',
    'poshan-calculator',
    'date-difference-calculator',
    'bmi-calculator',
  ],
  keywords: ['age calculator', 'how old am i', 'date of birth calculator', 'exact age in days'],
};
