import type { ToolConfig } from '@/lib/tool-types';

export const ageCalculatorConfig: ToolConfig = {
  slug: 'age-calculator',
  name: 'Age Calculator',
  category: 'calculator',
  seoTitle: 'Age Calculator Free — Exact Years, Months & Days | ToolsFlash',
  seoDescription:
    'Calculate your exact age in years, months, weeks, days, and hours plus next birthday countdown and day of week born. Works for any past or future date.',
  h1: 'Exact Age Calculator',
  intro:
    'Find your exact chronological age in years, months, and days—plus total weeks, days lived, day of the week you were born, and a countdown to your next birthday.',
  shortDescription: 'Exact age in years, months, days, weeks, and next birthday countdown.',
  icon: 'age',
  howTo: [
    'Select your Date of Birth using the date picker.',
    'Keep "Calculate Age On" set to today—or pick any past or future date for school, sports, or retirement cutoffs.',
    'View your exact age breakdown in years, months, and days instantly.',
    'Check fun stats including total days lived, day of week born, and days remaining until your next birthday.',
  ],
  faq: [
    {
      q: 'Does the age calculator account for leap years and varying month lengths?',
      a: 'Yes! ToolsFlash uses exact calendar month arithmetic and real leap-year day counts (28, 29, 30, and 31 days) so your chronological age is accurate to the single day.',
    },
    {
      q: 'Can I calculate how old I will be on a specific future date?',
      a: 'Yes. Change the "Calculate Age On" date to any future date—handy for checking retirement eligibility, visa cutoffs, or school enrollment ages.',
    },
    {
      q: 'What day of the week was I born on?',
      a: 'As soon as you enter your birth date, ToolsFlash displays the exact day of the week (Monday through Sunday) you were born.',
    },
    {
      q: 'Is my date of birth stored anywhere?',
      a: 'Never. All date math runs 100% locally inside your browser tab.',
    },
  ],
  related: ['bmi-calculator', 'percentage-calculator', 'unit-converter'],
  keywords: ['age calculator', 'how old am i', 'date of birth calculator', 'exact age in days'],
  sections: [
    {
      heading: 'Exact Chronological Age for Forms, Eligibility, and Milestones',
      body: 'Government applications, insurance quotes, school admissions, and medical forms frequently ask for exact age in years, months, and days on a specific cutoff date. ToolsFlash handles leap years and varying month lengths accurately so you get an instant, dependable answer.',
    },
    {
      heading: 'Next Birthday Countdown & Lifetime Stats',
      body: 'Curious whether you have passed 10,000 days alive or which weekday your next birthday falls on? ToolsFlash breaks down total months, weeks, days, and hours lived alongside your next birthday countdown automatically.',
    },
    {
      heading: 'Private and Instant on Every Device',
      body: 'No birth dates are logged or sent to a server—everything computes locally in your browser.',
    },
  ],
};
