import type { ToolConfig } from '@/lib/tool-types';

export const findAndReplaceConfig: ToolConfig = {
  slug: 'find-and-replace',
  name: 'Find and Replace',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Find and Replace Text Online - Bulk & Regex | ToolsFlash',
  seoDescription:
    'Bulk find and replace text in your browser with case-sensitive, whole-word, and regular expression toggles, live match counts, and one-click undo.',
  h1: 'Online Find and Replace Text Tool',
  intro:
    'Find and Replace searches and updates recurring words, phrases, or regular expression patterns across large text blocks locally in your browser with instant match counts and undo support.',
  shortDescription: 'Bulk find and replace with case-sensitive, whole-word, and regex modes.',
  icon: 'find-replace',
  status: 'planned',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'UtilitiesApplication',
  howTo: [
    'Paste your document, CSV snippet, HTML template, or code block into the main text editor.',
    'Enter the target phrase or pattern in the Find field and the new value in the Replace With field.',
    'Enable Case-Sensitive, Whole-Word, or Regular Expression toggles as needed and verify the live match count.',
    'Click Replace All to apply the edit, Undo Last Replace if you want to revert, or copy and download the updated text.',
  ],
  whyUse: [
    'Previews exact match counts before modifying a single character so you avoid unintended bulk edits.',
    'Supports standard literal replacements as well as full JavaScript regular expressions with capture group references.',
    'Keeps an instant Undo button ready immediately after every bulk replace action for worry-free experimentation.',
    'Runs completely offline inside your browser tab so confidential reports, legal templates, and config files stay private.',
  ],
  tips: [
    'Enable Whole-Word matching when renaming short words like id or plan so partial matches inside longer words stay untouched.',
    'When using Regular Expression mode, reference captured groups inside the Replace field with $1, $2, or the full match with $&.',
    'For tricky multi-group regular expressions, prototype and inspect individual captures in Regex Tester before running a bulk replacement.',
  ],
  privacyNote:
    'Find and Replace executes strictly inside your browser using native JavaScript string and RegExp APIs. No pasted documents or search queries leave your device.',
  limitations: [
    'Operates on plain UTF-8 text; bold styling, hyperlinks, and comments from Word or Google Docs are not preserved.',
    'Whole-Word matching relies on standard ASCII word boundaries (\\b), which may behave unexpectedly on accented or non-Latin characters.',
    'Undo history persists only for the active browser session and clears if you refresh or close the page.',
  ],
  faq: [
    {
      q: 'What happens if I type an invalid regular expression?',
      a: 'ToolsFlash catches syntax errors gracefully, leaves your document untouched, and displays a clear error banner explaining what failed to compile.',
    },
    {
      q: 'Does plain text mode expand special dollar signs like $1 in replacements?',
      a: 'No. When Regular Expression mode is turned off, replacement strings are inserted literally so prices like $100 or template tokens stay intact.',
    },
    {
      q: 'Can I undo a bulk replacement if it changed more text than expected?',
      a: 'Yes. Every Replace All click saves your previous text state so clicking Undo Last Replace restores your document in one step.',
    },
    {
      q: 'Are large documents safe to paste into this editor?',
      a: 'Yes for privacy—everything runs locally in memory without network requests. For files over several megabytes, a desktop editor may respond faster.',
    },
  ],
  related: ['regex-tester', 'text-diff', 'remove-duplicate-lines', 'word-counter'],
  keywords: [
    'find and replace online',
    'bulk text replace',
    'regex find and replace',
    'search and replace text tool',
  ],
};
