import type { ToolConfig } from '@/lib/tool-types';

export const unitConverterConfig: ToolConfig = {
  slug: 'unit-converter',
  name: 'Unit Converter',
  category: 'calculator',
  privacyBadge: 'Calculated in your browser - no data sent',
  seoTitle: 'Unit Converter Free - Length, Weight & Temp | ToolsFlash',
  seoDescription:
    'Convert Length, Weight, Temperature (°F/°C/K), Area, Volume, Speed, and Digital Data units between US Imperial and Metric instantaneously.',
  h1: 'All-in-One Online Unit Converter',
  intro:
    'Unit Converter converts Length, Weight, Temperature, Area, Volume, Speed, and Digital Data between Imperial and Metric units, in your browser.',
  shortDescription: 'Convert Length, Weight, Temp, Area, Volume, Speed & Data units.',
  icon: 'unit',
  howTo: [
    'Choose a measurement category tab (Length, Weight, Temperature, Area, Volume, Speed, or Digital Data).',
    'Enter any value and select your source ("From") and target ("To") units.',
    'Click Swap anytime to invert the conversion direction immediately.',
    'Scan the All-Units Comparison grid underneath to view every equivalent unit at once.',
  ],
  whyUse: [
    'Combines seven everyday measurement categories—Length, Weight, Temperature, Area, Volume, Speed, and Data—in one fast tab.',
    'Displays your input converted into every unit in the category simultaneously to save extra clicks.',
    'Uses exact affine formulas for Fahrenheit, Celsius, and Kelvin alongside high-precision SI conversion factors.',
    'Runs completely offline in your browser with instant keystroke updates.',
  ],
  tips: [
    'Use the All-Units Comparison table below the primary box when checking cooking volumes, shipping weights, or travel distances across multiple units at once.',
    'Remember that US liquid gallons (3.785 L) differ from UK imperial gallons (4.546 L)—verify which standard a recipe or spec sheet expects.',
    'For currency exchange conversions instead of physical units, switch to our Currency Converter.',
  ],
  privacyNote:
    'Unit Converter computes every conversion locally in your browser using JavaScript. No inputs are uploaded or logged.',
  limitations: [
    'Digital storage uses binary OS scaling (1 KB = 1,024 B, 1 MB = 1,024 KB) rather than decimal hard-drive marketing units (1,000 B).',
    'Volume conversions use US customary liquid units (US cups, pints, quarts, gallons) unless metric liters/milliliters are selected.',
    'Outputs are formatted cleanly to practical precision (up to 6 significant digits) for everyday work.',
  ],
  faq: [
    {
      q: 'Does this converter handle both US Imperial and Metric systems?',
      a: 'Yes. Convert feet to meters, miles to kilometers, pounds to kilograms, Fahrenheit to Celsius, US gallons to liters, square feet to square meters, and more.',
    },
    {
      q: 'How are Temperature conversions handled?',
      a: 'Unlike linear units, Temperature uses exact affine formulas: °C = (°F − 32) × 5/9 and K = °C + 273.15.',
    },
    {
      q: 'What base is used for Digital Storage (MB, GB, TB)?',
      a: 'Standard binary IEC/OS storage scaling (1 KB = 1,024 B, 1 MB = 1,024 KB, 1 GB = 1,024 MB) is used for clean file-size comparisons.',
    },
    {
      q: 'Can I view all converted units simultaneously?',
      a: 'Yes. Beneath the primary output, ToolsFlash displays your input converted into every other unit in that category at a glance.',
    },
  ],
  related: ['currency-converter', 'percentage-calculator', 'bmi-calculator'],
  keywords: [
    'unit converter',
    'metric to imperial converter',
    'feet to meters',
    'fahrenheit to celsius',
    'lbs to kg',
  ],
};
