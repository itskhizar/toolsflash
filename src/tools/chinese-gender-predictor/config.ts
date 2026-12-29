import type { ToolConfig } from '@/lib/tool-types';

export const chineseGenderPredictorConfig: ToolConfig = {
  slug: 'chinese-gender-predictor',
  name: 'Chinese Gender Predictor Calculator',
  category: 'calculator',
  badge: '2026–2027',
  privacyBadge: 'Calculated locally — no personal dates stored',
  seoTitle: 'Chinese Gender Predictor Calculator 2027 | ToolsFlash',
  seoDescription:
    'Free Chinese Gender Predictor Calculator 2026–2027 with automatic Chinese Lunar Age converter, conception/due date lookup, and interactive 18–45 chart.',
  h1: 'Chinese Gender Predictor Calculator & Lunar Chart (2026–2027)',
  intro:
    'Chinese Gender Predictor Calculator automatically converts your Gregorian birthday and conception date (or due date) into traditional Chinese Lunar Age and Lunar Conception Month, then highlights your Boy or Girl result on the interactive 18–45 chart.',
  shortDescription: 'Predict baby boy or girl using Chinese Lunar Age & interactive 18–45 chart.',
  icon: 'age',
  howTo: [
    'Enter the mother’s Gregorian Date of Birth to calculate her exact Chinese Lunar Age.',
    'Choose Conception Date, Estimated Due Date (EDD), or Last Menstrual Period (LMP).',
    'View your Chinese Lunar Age, Lunar Conception Month (1–12), and Boy or Girl result.',
    'Click any cell on the interactive 18–45 Chinese Gender Chart to compare other months.',
  ],
  whyUse: [
    'Handles January–February Chinese Lunar New Year boundaries automatically.',
    'Supports Conception Date, Due Date (minus 266 days), and LMP (plus 14 days) in one view.',
    'Highlights your exact row and column on the full interactive 18–45 × Month 1–12 chart.',
    'Runs 100% locally inside your browser—personal birth and pregnancy dates never leave your device.',
  ],
  tips: [
    'Avoid using Western age on paper charts—traditional Chinese lunar age is usually 1 to 2 years higher.',
    'Use the Due Date (EDD) tab if you only know your ultrasound due date.',
    'Click any cell in the interactive chart below to explore 2026 and 2027 lunar months.',
  ],
  privacyNote:
    'Chinese Gender Predictor Calculator runs completely inside your browser using native Intl Chinese Lunar Calendar APIs. No personal dates are uploaded or stored.',
  limitations: [
    'For cultural interest and entertainment only: scientific studies confirm ~50% accuracy (same as a coin flip).',
    'Only medical screening (NIPT or anatomy ultrasound) performed by a healthcare provider can confirm fetal sex.',
    'The traditional Qing Dynasty chart covers Chinese Lunar Ages 18 through 45.',
  ],
  faq: [
    {
      q: 'How does the Chinese Gender Predictor Calculator work?',
      a: 'It converts the mother’s Gregorian birthday and conception date into Chinese Lunar Age (18–45) and Lunar Conception Month (1–12), then highlights the matching Boy or Girl cell on the traditional chart.',
    },
    {
      q: 'Why is Chinese Lunar Age 1 or 2 years higher than Western age?',
      a: 'Traditional Chinese reckoning (Xusui) counts a newborn as age 1 at birth and adds one year every Chinese Lunar New Year rather than on a Western birthday.',
    },
    {
      q: 'Can I calculate using my Due Date instead of Conception Date?',
      a: 'Yes. Switch to the By Due Date (EDD) tab and the calculator subtracts 266 days to estimate conception and map the exact lunar month automatically.',
    },
    {
      q: 'How accurate is the 2026–2027 Chinese Gender Calendar?',
      a: 'It is a traditional folk custom meant strictly for entertainment; clinical studies show roughly 50% real-world accuracy.',
    },
  ],
  related: ['sun-moon-rising-calculator', 'age-calculator', 'date-difference-calculator', 'poshan-calculator', 'bmi-calculator'],
  keywords: [
    'chinese gender predictor',
    'chinese gender predictor calculator',
    'chinese gender calendar 2027',
    'chinese gender chart 2026 2027',
    'chinese lunar age calculator',
    'chinese birth chart boy or girl',
    'baby gender predictor calculator',
    'conception month gender chart',
  ],
};
