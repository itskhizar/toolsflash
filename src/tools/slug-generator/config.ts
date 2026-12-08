import type { ToolConfig } from '@/lib/tool-types';

export const slugGeneratorConfig: ToolConfig = {
  slug: 'slug-generator',
  name: 'Slug Generator',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'URL Slug Generator - Clean SEO Slugs Batch | ToolsFlash',
  seoDescription:
    'Convert titles or batch headline lists into clean SEO-friendly URL slugs with Unicode normalization, custom separators, stop-word removal, and max length.',
  h1: 'SEO URL Slug Generator & Batch Converter',
  intro:
    'Slug Generator transforms single article titles or multi-line batch lists into clean, lowercase, ASCII-safe URL slugs with Unicode accent stripping, stop-word filtering, and smart word-boundary truncation.',
  shortDescription: 'Convert headlines or batch lists into clean SEO-friendly URL slugs.',
  icon: 'slug',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'UtilitiesApplication',
  howTo: [
    'Type a single page title or paste multiple headlines—one per line—into the input editor.',
    'Choose a hyphen (-) or underscore (_) separator to match your CMS or file-naming convention.',
    'Optionally enable Stop-Word Removal and set a maximum character length without cutting words in half.',
    'Copy individual slugs with one click, copy the entire batch list, or download the slugs as a .txt file.',
  ],
  whyUse: [
    'Normalizes Unicode diacritics using NFD decomposition so accented characters like café or résumé become clean cafe and resume paths.',
    'Truncates long headlines cleanly at word boundaries instead of chopping the final keyword mid-syllable.',
    'Processes dozens or hundreds of blog titles simultaneously for fast CMS migrations and editorial calendars.',
    'Runs strictly in your browser tab so unpublished product names and upcoming campaign URLs remain confidential.',
  ],
  tips: [
    'Prefer hyphens (-) over underscores (_) for public web URLs because search engines treat hyphens as word separators.',
    'Turn on Stop-Word Removal to shorten verbose titles by stripping filler words such as the, of, in, and for.',
    'Set a max length between 50 and 65 characters to keep blog permalinks readable in browser address bars and search snippets.',
  ],
  privacyNote:
    'Slug Generator performs all Unicode normalization and text transformations locally inside your browser. Draft article titles and batch URL lists are never sent to external servers.',
  limitations: [
    'Transliterates Latin diacritics and common European ligatures (such as æ, œ, and ß), but strips non-Latin scripts like Cyrillic, Arabic, or CJK characters.',
    'Does not check whether a generated slug already exists inside your live CMS or database.',
    'When a single word alone exceeds your chosen maximum length, the tool hard-trims that word to honor the character cap.',
  ],
  faq: [
    {
      q: 'How does Unicode normalization handle accented letters?',
      a: 'Slug Generator decomposes accented characters with Unicode NFD normalization and removes combining diacritical marks, converting strings like Crème Brûlée into creme-brulee cleanly.',
    },
    {
      q: 'Which stop words are removed when Stop-Word Removal is enabled?',
      a: 'Enabling the option strips common English connector words—a, an, the, of, in, to, for, and, and or—while keeping all remaining words intact.',
    },
    {
      q: 'Does max length truncation cut words in the middle?',
      a: 'No. Whenever possible, truncation backs up to the last complete separator boundary so your URL ends cleanly on a whole word.',
    },
    {
      q: 'Can I convert a whole spreadsheet column of article titles at once?',
      a: 'Yes. Paste a multi-line list of titles—one per line—and copy every generated slug together or download them as a plain text file.',
    },
  ],
  related: ['text-case-converter', 'word-counter', 'remove-duplicate-lines', 'base64-encoder-decoder'],
  keywords: [
    'slug generator',
    'url slug converter',
    'seo permalink generator',
    'batch slug maker',
  ],
};
