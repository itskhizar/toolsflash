import type { ToolConfig } from '@/lib/tool-types';

export const unitConverterConfig: ToolConfig = {
  slug: 'unit-converter',
  name: 'Unit Converter',
  category: 'calculator',
  seoTitle: 'Unit Converter Free — Length, Weight, Temp & Data | ToolsFlash',
  seoDescription:
    'Convert Length, Weight/Mass, Temperature (°F/°C/K), Area, Volume, Speed, and Digital Data units between US Imperial and Metric instantaneously.',
  h1: 'All-in-One Online Unit Converter',
  intro:
    'Instantly convert between US Imperial and Metric measurements across 7 categories—Length, Weight, Temperature, Area, Volume, Speed, and Digital Storage—with real-time precision.',
  shortDescription: 'Convert Length, Weight, Temp, Area, Volume, Speed & Data units.',
  icon: 'unit',
  howTo: [
    'Pick a measurement category tab (Length, Weight, Temperature, Area, Volume, Speed, or Digital Data).',
    'Enter any value and select your "From" and "To" units.',
    'Click the Swap button anytime to flip the direction instantly.',
    'Scan the All-Units Comparison grid below to see every equivalent unit at once.',
  ],
  faq: [
    {
      q: 'Does this converter handle both US Imperial and Metric systems?',
      a: 'Yes! Convert feet to meters, miles to kilometers, pounds to kilograms, Fahrenheit to Celsius, US gallons to liters, square feet to square meters, and much more.',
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
      a: 'Yes! Beneath the primary output, ToolsFlash displays your input converted into every other unit in that category at a glance.',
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
  sections: [
    {
      heading: 'Seven Essential Measurement Converters in One Instant Tab',
      body: 'Switching between US Customary units (inches, feet, miles, pounds, Fahrenheit, US gallons) and Metric SI units (centimeters, meters, kilometers, kilograms, Celsius, liters) happens daily in cooking, engineering, shipping, fitness, and international travel. ToolsFlash keeps all seven measurement categories one click apart.',
    },
    {
      heading: 'See Every Equivalent Unit Side by Side',
      body: 'Typing "5 miles" does not just show kilometers—it simultaneously shows feet, yards, meters, and nautical miles in the comparison grid below so you save extra clicks.',
    },
    {
      heading: 'Zero Reloads, High Floating-Point Precision',
      body: 'Calculations update locally in real time up to 6 significant digits with clean formatting.',
    },
  ],
};
