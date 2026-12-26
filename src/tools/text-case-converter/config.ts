import type { ToolConfig } from '@/lib/tool-types';

export const textCaseConverterConfig: ToolConfig = {
  slug: 'text-case-converter',
  name: 'Text Case Converter',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Text Case Converter Free - Upper, Title Case | ToolsFlash',
  seoDescription:
    'Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case instantly inside your browser.',
  h1: 'Free Online Text Case Converter',
  intro:
    'Text Case Converter switches text between Sentence case, Title Case, UPPERCASE, lowercase, and developer naming styles in your browser.',
  shortDescription: 'Transform text to Title Case, Sentence case, UPPER, camelCase, and snake_case.',
  icon: 'text-case',
  howTo: [
    'Paste or type your text into the editor box.',
    'Click a formatting mode such as Sentence case, Title Case, UPPERCASE, lowercase, camelCase, PascalCase, snake_case, or kebab-case.',
    'Optionally click "Clean Extra Spaces" to collapse double spaces and trim trailing whitespace.',
    'Click "Copy Result" or export your formatted text as a plain .txt file.',
  ],
  whyUse: [
    'Fixes accidental Caps Lock paragraphs or messy copied headings across full articles in one click.',
    'Serves both writers (Sentence case, Title Case) and programmers (camelCase, PascalCase, snake_case, kebab-case) in one clean view.',
    'Keeps your original input handy so you can compare formatting styles or revert immediately.',
    'Runs in milliseconds locally with no character cap, no signup, and no server logging.',
  ],
  tips: [
    'Use Sentence case for body paragraphs, FAQ answers, and UI labels so text stays easy to scan.',
    'Use kebab-case when converting blog post titles or file titles into clean, SEO-friendly URL slugs and image filenames.',
    'Run "Clean Extra Spaces" after copying text out of PDFs or spreadsheets to remove stray double spaces.',
  ],
  privacyNote:
    'Text Case Converter runs purely in local JavaScript inside your browser tab. Your drafts, emails, and code identifiers never leave your device.',
  limitations: [
    'Automatic Title Case and Sentence case do not preserve specialized brand capitalization (such as "iPhone" or "macOS") or acronyms (like "PDF" or "API"), so review proper nouns after converting.',
    'Operates on plain text and strips rich-text styling like bold, italics, or embedded hyperlinks.',
    'Very large multi-megabyte log files may briefly pause older mobile browsers during regex replacement.',
  ],
  faq: [
    {
      q: 'What is the difference between Sentence case and Title Case?',
      a: 'Sentence case capitalizes only the first letter of each sentence like normal prose, while Title Case capitalizes each major word for blog titles and headings.',
    },
    {
      q: 'Can developers use this for variable and URL slug formatting?',
      a: 'Yes. One-click camelCase, PascalCase, snake_case, and kebab-case modes convert phrases cleanly into JavaScript variables, Python names, database fields, or URL slugs.',
    },
    {
      q: 'Does Text Case Converter upload my text anywhere?',
      a: 'No. Every transformation runs locally inside your browser tab with zero network traffic.',
    },
    {
      q: 'Can I undo a conversion if I click the wrong button?',
      a: 'Yes. ToolsFlash keeps your original pasted text accessible so you can test different modes or restore it anytime.',
    },
  ],
  related: ['word-counter', 'text-to-pdf', 'json-formatter', 'base64-encoder-decoder'],
  keywords: [
    'text case converter',
    'title case converter',
    'uppercase to lowercase',
    'sentence case tool',
    'camelCase converter',
  ],
};
