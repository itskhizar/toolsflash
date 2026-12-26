import type { ToolConfig } from '@/lib/tool-types';

export const poshanCalculatorConfig: ToolConfig = {
  slug: 'poshan-calculator',
  name: 'Poshan Calculator & Growth Monitor',
  category: 'calculator',
  badge: 'WHO 2006',
  privacyBadge: 'Calculated locally — zero child data uploaded',
  seoTitle: 'Poshan Calculator & Growth Monitoring Tool | ToolsFlash',
  seoDescription:
    'Free Poshan Calculator & WHO child growth monitoring tool (0–5 years). Check WAZ, HAZ, WHZ Z-scores, SAM, MAM, stunting, underweight & MUAC privately.',
  h1: 'Poshan Calculator & Child Growth Monitoring Tool',
  intro:
    'Poshan Calculator evaluates child growth for ages 0 to 60 months against WHO Child Growth Standards—computing Weight-for-Age, Height-for-Age, Weight-for-Height (SAM/MAM), BMI-for-Age Z-scores, and MUAC privately in your browser.',
  shortDescription: 'Check WHO child growth Z-scores, SAM/MAM, stunting, underweight & MUAC (0–5 yrs).',
  icon: 'bmi',
  howTo: [
    'Select Boy or Girl and enter either Date of Birth or age in months (0 to 60).',
    'Enter weight (kg or lbs) and length/height (cm or inches).',
    'Optionally add MUAC in centimeters for children aged 6 to 59 months.',
    'Review WAZ, HAZ, WHZ (SAM/MAM), and BMI-for-Age Z-scores, then copy the report.',
  ],
  whyUse: [
    'Uses WHO 2006 LMS Child Growth Standards for boys and girls aged 0 to 60 months.',
    'Color-codes Normal, Moderate (MAM / Stunted / Underweight), and Severe (SAM) thresholds instantly.',
    'Eliminates manual paper growth-chart lookup errors for Anganwadi workers and parents.',
    'Runs 100% locally in your browser with zero child health data ever uploaded.',
  ],
  tips: [
    'Measure recumbent length lying down under 24 months and standing height at 24 months or older.',
    'Weigh barefoot on a zeroed scale at a consistent time each month for accurate trend tracking.',
    'Combine WHZ with MUAC (<11.5 cm = SAM, 11.5–12.4 cm = MAM, ≥12.5 cm = Normal) for ages 6–59 months.',
  ],
  privacyNote:
    'Poshan Calculator runs every WHO LMS Z-score calculation strictly in local browser JavaScript. No child measurements or birth dates ever leave your device.',
  limitations: [
    'Built for children aged 0 to 60 months (WHO 2006 standards); adults should use the BMI Calculator.',
    'For screening and educational reference only—always consult a pediatrician or local NRC for SAM/MAM care.',
    'Preterm infants may require corrected gestational age under pediatric guidance during the first 24 months.',
  ],
  faq: [
    {
      q: 'What is a Poshan Calculator and how does it work?',
      a: 'A Poshan Calculator evaluates child growth (0–60 months) against WHO Child Growth Standards and Poshan Tracker classifications, computing Weight-for-Age (WAZ), Height-for-Age (HAZ), Weight-for-Height (WHZ), and BMI-for-Age Z-scores.',
    },
    {
      q: 'What is the difference between SAM and MAM?',
      a: 'SAM (Severe Acute Malnutrition) is a Weight-for-Height Z-score below -3 SD or MUAC under 11.5 cm requiring prompt medical care. MAM (Moderate Acute Malnutrition) falls between -3 SD and -2 SD (or MUAC 11.5–12.4 cm) and calls for targeted nutrition follow-up.',
    },
    {
      q: 'What do WAZ, HAZ, and WHZ Z-scores mean?',
      a: 'WAZ checks underweight, HAZ checks stunting, and WHZ checks acute wasting (SAM/MAM) or overweight. Values between -2 SD and +2 SD fall in the healthy WHO normal zone.',
    },
    {
      q: 'Can Anganwadi workers and parents use this on mobile privately?',
      a: 'Yes. All WHO LMS tables run locally inside your mobile or desktop browser with zero server uploads or logins.',
    },
  ],
  related: ['bmi-calculator', 'age-calculator', 'unit-converter', 'percentage-calculator'],
  keywords: [
    'poshan calculator',
    'poshan tracker growth monitoring tool',
    'child growth monitoring calculator',
    'who z score calculator',
    'sam mam calculator',
    'stunting wasting underweight calculator',
    'anganwadi growth chart calculator',
    'muac calculator child malnutrition',
    'child bmi calculator 0-5 years',
  ],
};
