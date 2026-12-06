import type { ToolConfig } from '@/lib/tool-types';

export const textCaseConverterConfig: ToolConfig = {
  slug: 'text-case-converter',
  name: 'Text Case Converter',
  category: 'text',
  seoTitle: 'Text Case Converter Free — Uppercase, Title & CamelCase | ToolsFlash',
  seoDescription:
    'Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case instantly inside your browser.',
  h1: 'Free Online Text Case Converter',
  intro:
    'Accidentally left Caps Lock on or formatting code identifiers and blog titles? Convert any text between Sentence case, Title Case, UPPERCASE, lowercase, camelCase, snake_case, and kebab-case in one click.',
  shortDescription: 'Transform text to Title Case, Sentence case, UPPER, camel & snake.',
  icon: 'text-case',
  howTo: [
    'Paste or type your text into the editor box.',
    'Click any transformation button (Sentence case, Title Case, UPPERCASE, lowercase, camelCase, PascalCase, snake_case, or kebab-case).',
    'Optionally click "Clean Extra Spaces" to strip messy double spaces and trailing whitespace.',
    'Click "Copy Result" or download as a plain .txt file.',
  ],
  faq: [
    {
      q: 'What is the difference between Sentence case and Title Case?',
      a: 'Sentence case capitalizes only the first letter of each sentence (like normal paragraphs). Title Case capitalizes every major word—ideal for blog headlines, book titles, and YouTube titles.',
    },
    {
      q: 'Can developers use this for variable and URL slug formatting?',
      a: 'Yes! One-click camelCase, PascalCase, snake_case, and kebab-case modes turn plain phrases cleanly into JavaScript variables, Python identifiers, or SEO-friendly URL slugs.',
    },
    {
      q: 'Does Text Case Converter upload my text anywhere?',
      a: 'No. Every transformation executes locally inside your browser tab in less than a millisecond.',
    },
    {
      q: 'Can I undo a conversion if I click the wrong button?',
      a: 'Yes! ToolsFlash preserves your original pasted text so you can compare modes freely or restore it anytime.',
    },
  ],
  related: ['word-counter', 'text-to-pdf', 'json-formatter'],
  keywords: [
    'text case converter',
    'title case converter',
    'uppercase to lowercase',
    'sentence case tool',
    'camelCase converter',
  ],
  sections: [
    {
      heading: 'Fix Caps Lock Mistakes and Format Headlines Instantly',
      body: 'Nothing slows down writing like realizing you typed an entire paragraph in ALL CAPS or copied a headline with inconsistent capitalization. ToolsFlash converts full articles, spreadsheet columns, or email drafts cleanly with one tap.',
    },
    {
      heading: 'Built for Both Writers and Software Developers',
      body: 'Copywriters and editors love Sentence case and Title Case for articles, newsletters, and headings. Software engineers rely on camelCase, PascalCase, snake_case, and kebab-case to format API fields, CSS classes, database columns, and URL slugs cleanly.',
    },
    {
      heading: 'Zero Lag, Zero Tracking',
      body: 'Everything transforms locally in JavaScript right in your browser—no page reloads, no word limits, and no text sent to external servers.',
    },
  ],
};
