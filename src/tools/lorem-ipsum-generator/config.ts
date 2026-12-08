import type { ToolConfig } from '@/lib/tool-types';

export const loremIpsumGeneratorConfig: ToolConfig = {
  slug: 'lorem-ipsum-generator',
  name: 'Lorem Ipsum Generator',
  category: 'text',
  privacyBadge: 'Generated locally in your browser - no uploads',
  seoTitle: 'Lorem Ipsum Generator - Text & HTML Markup | ToolsFlash',
  seoDescription:
    'Generate authentic Latin Lorem Ipsum paragraphs, sentences, or words in plain text or HTML <p> tags directly in your browser. Free and instant.',
  h1: 'Lorem Ipsum Placeholder Text Generator',
  intro:
    'Lorem Ipsum Generator produces authentic Latin placeholder paragraphs, sentences, or exact word counts in plain text or clean HTML paragraph tags right inside your browser.',
  shortDescription: 'Generate Latin Lorem Ipsum paragraphs, sentences, or words in plain text or HTML.',
  icon: 'lorem',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'UtilitiesApplication',
  howTo: [
    'Pick whether you need full paragraphs, individual sentences, or an exact number of placeholder words.',
    'Adjust the quantity slider or numeric input between 1 to 20 paragraphs, 1 to 50 sentences, or 5 to 500 words.',
    'Toggle whether the output should open with the traditional Lorem ipsum dolor sit amet sentence and choose Plain Text or HTML tags.',
    'Copy the generated placeholder text with one click or download it as a .txt or .html snippet.',
  ],
  whyUse: [
    'Uses authentic classical Latin vocabulary adapted from Cicero rather than repetitive nonsensical word loops.',
    'Switches effortlessly between clean plain text for design mockups and ready-to-paste HTML paragraph elements.',
    'Displays live word, sentence, paragraph, and character totals so your wireframe matches target copy budgets.',
    'Generates text instantaneously offline inside your browser without hitting external APIs or rate limits.',
  ],
  tips: [
    'Use Word mode when testing tight UI labels, product cards, or meta description slots that must fit an exact copy length.',
    'Switch output format to HTML <p> tags when pasting multi-paragraph filler directly into static templates or CMS source editors.',
    'Turn off the classic opening line when generating multiple separate blocks on the same mockup so every card looks distinct.',
  ],
  privacyNote:
    'Lorem Ipsum Generator runs entirely inside your local browser tab using static Latin text pools. No requests are sent to external servers while generating or downloading copy.',
  limitations: [
    'Produces standard Latin filler text only and does not synthesize topical industry copy or non-Latin writing scripts.',
    'Caps single-click generation at 20 paragraphs, 50 sentences, or 500 words to keep browser rendering lightweight.',
    'HTML output wraps paragraphs in plain <p> tags without nested headings, lists, or CSS styling classes.',
  ],
  faq: [
    {
      q: 'Why do designers and developers still use Lorem Ipsum?',
      a: 'Lorem Ipsum mimics realistic English letter frequencies and word lengths without distracting reviewers with readable copy, keeping attention on typography, spacing, and layout hierarchy.',
    },
    {
      q: 'Can I generate Lorem Ipsum wrapped in HTML paragraph tags?',
      a: 'Yes. Select the HTML (<p> tags) output toggle to wrap every generated paragraph cleanly inside opening and closing <p> elements ready for web templates.',
    },
    {
      q: 'How do I start with or skip the classic Lorem ipsum dolor sit amet line?',
      a: 'Use the checkbox labeled Start with Lorem ipsum dolor sit amet to include or omit the traditional opening sentence on demand.',
    },
    {
      q: 'Does this generator work offline without calling an API?',
      a: 'Yes. All placeholder text generation runs locally in TypeScript inside your browser tab with instant output and zero network latency.',
    },
  ],
  related: ['word-counter', 'text-case-converter', 'text-to-pdf', 'text-diff'],
  keywords: [
    'lorem ipsum generator',
    'placeholder text generator',
    'dummy text html',
    'latin filler paragraphs',
  ],
};
