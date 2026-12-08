import type { ToolConfig } from '@/lib/tool-types';

export const colorConverterConfig: ToolConfig = {
  slug: 'color-converter',
  name: 'Color Converter',
  category: 'developer',
  badge: 'Dev',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Color Converter - HEX, RGB, HSL, CMYK & WCAG | ToolsFlash',
  seoDescription:
    'Convert colors between HEX, RGB, HSL, HSV, and CMYK in real time with a live color picker and WCAG 2.1 AA/AAA accessibility contrast ratio checker.',
  h1: 'HEX, RGB, HSL, HSV & CMYK Color Converter + Contrast Checker',
  intro:
    'Color Converter synchronizes HEX, RGB, HSL, HSV, and CMYK color models in real time alongside an interactive picker and a WCAG 2.1 AA and AAA contrast ratio checker right inside your browser.',
  shortDescription: 'Convert HEX, RGB, HSL, HSV, and CMYK colors with live WCAG contrast checks.',
  icon: 'color',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'DeveloperApplication',
  howTo: [
    'Pick a shade using the native color swatch or type directly into the HEX, RGB, HSL, HSV, or CMYK fields.',
    'Copy CSS-ready color strings for any model in one click to paste into stylesheets, Tailwind configs, or design specs.',
    'Review the live WCAG 2.1 contrast ratios against pure white and pure black with AA and AAA pass/fail indicators.',
    'Select a custom background swatch in the contrast checker to verify exact brand-on-brand button or badge legibility.',
  ],
  whyUse: [
    'Keeps all five standard digital and print color spaces—HEX, RGB, HSL, HSV, and CMYK—perfectly synchronized on every edit.',
    'Computes exact WCAG 2.1 sRGB relative luminance ratios so designers catch inaccessible text pairings before shipping.',
    'Provides instant one-click CSS snippets alongside rounded integer readouts for handoff to print vendors or front-end engineers.',
    'Runs completely offline inside your browser tab with instant response and zero external font or API calls.',
  ],
  tips: [
    'Aim for at least a 4.5:1 contrast ratio for normal body text (WCAG AA) and 7.0:1 for enhanced readability (WCAG AAA).',
    'Use HSL lightness sliders when deriving hover, active, or muted tint variants from a single brand primary color.',
    'Remember that device-independent CMYK math gives a strong digital estimate, while final press colors depend on ICC ink profiles.',
  ],
  privacyNote:
    'Color Converter computes all color space transformations and WCAG luminance math locally in TypeScript inside your browser. No design palettes or brand values leave your device.',
  limitations: [
    'Converts standard 8-bit sRGB colors without alpha transparency channels or wide-gamut Display-P3 and OKLCH spaces.',
    'CMYK values use standard mathematical sRGB-to-CMYK formulas rather than commercial ICC press profiles such as FOGRA39 or SWOP.',
    'Rounding integer channels across multiple round-trip conversions between RGB, HSL, HSV, and CMYK can shift individual values by ±1.',
  ],
  faq: [
    {
      q: 'How is WCAG 2.1 contrast ratio calculated?',
      a: 'Each color’s sRGB channels are linearized to compute relative luminance (L), and the ratio equals (L1 + 0.05) divided by (L2 + 0.05), ranging from 1:1 up to 21:1.',
    },
    {
      q: 'What contrast thresholds pass WCAG AA versus AAA?',
      a: 'WCAG AA requires 4.5:1 for normal text and 3.0:1 for large text (18pt or 14pt bold), while WCAG AAA requires 7.0:1 for normal text and 4.5:1 for large text.',
    },
    {
      q: 'What is the difference between HSL and HSV color models?',
      a: 'Both share Hue, but HSL (Lightness) places pure white at 100% lightness and pure saturated colors at 50%, while HSV (Value/Brightness) places pure saturated colors at 100% value.',
    },
    {
      q: 'Can I enter 3-digit shorthand hex codes like #09f?',
      a: 'Yes. Typing a valid 3-digit shorthand hex code automatically expands it to full 6-digit sRGB channels and updates RGB, HSL, HSV, CMYK, and WCAG contrast badges immediately.',
    },
  ],
  related: ['json-formatter', 'regex-tester', 'base64-encoder-decoder', 'qr-code-generator'],
  keywords: [
    'color converter',
    'hex to rgb hsl cmyk',
    'wcag contrast ratio checker',
    'css color model converter',
  ],
};
