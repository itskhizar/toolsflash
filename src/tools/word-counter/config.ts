import type { ToolConfig } from '@/lib/tool-types';

export const wordCounterConfig: ToolConfig = {
  slug: 'word-counter',
  name: 'Word Counter',
  category: 'text',
  privacyBadge: 'Processed in your browser - no uploads',
  seoTitle: 'Free Word Counter & Character Count Online | ToolsFlash',
  seoDescription:
    'Count words, characters (with and without spaces), sentences, paragraphs, reading time, and top keyword density instantaneously in your browser.',
  h1: 'Free Online Word & Character Counter',
  intro:
    'Word Counter calculates exact words, characters, sentences, reading time, and top keywords as you type, right in your browser.',
  shortDescription: 'Real-time word count, character count, reading time, and keywords.',
  icon: 'word-count',
  howTo: [
    'Type directly into the editor or paste your essay, blog draft, cover letter, or social post.',
    'Review live counts for words, characters with spaces, characters without spaces, sentences, and paragraphs.',
    'Check estimated silent reading time (200 WPM) and speaking time (130 WPM) for scripts and talks.',
    'Inspect the Top Keyword Density table to catch repetitive phrasing or balance SEO terms.',
  ],
  whyUse: [
    'Updates every writing metric instantaneously on each keystroke with zero page reloads or lag.',
    'Tracks characters with and without spaces side by side for strict essay, title, meta description, and social limits.',
    'Highlights recurring content words while filtering out common stop words so you can spot repetition fast.',
    'Keeps unpublished manuscripts, client drafts, and personal essays private inside your browser tab.',
  ],
  tips: [
    'Keep SEO title tags at or under 60 characters and meta descriptions at or under 155 characters using the live character counter.',
    'Use the speaking time estimate (130 words per minute) when rehearsing presentations, podcasts, or wedding speeches.',
    'After checking word count, copy your text into Text Case Converter to standardize headings or Text to PDF to export a clean handout.',
  ],
  privacyNote:
    'Word Counter runs 100% in JavaScript inside your browser tab. Nothing you type or paste is transmitted to or stored on ToolsFlash servers.',
  limitations: [
    'Counts words using standard whitespace and punctuation boundaries, which may differ slightly from word processors on hyphenated compounds or CJK scripts without spaces.',
    'Plain text mode does not preserve rich formatting such as bold text, footnotes, or Word comment balloons.',
    'Does not auto-save text after closing or refreshing the tab; keep your main draft in a document editor.',
  ],
  faq: [
    {
      q: 'Is my essay, article, or client draft sent to a server?',
      a: 'No. All text counting and keyword analysis execute locally inside your browser tab in real time, so nothing you write leaves your device.',
    },
    {
      q: 'How is reading time calculated?',
      a: 'Reading time uses an average silent adult reading speed of 200 words per minute (WPM), while speaking time uses a steady presentation pace of 130 WPM.',
    },
    {
      q: 'Does the character counter show counts both with and without spaces?',
      a: 'Yes. Both metrics update side by side, making it easy to meet SEO metadata caps, form field limits, and academic assignment guidelines.',
    },
    {
      q: 'What is the Keyword Density section used for?',
      a: 'Writers and editors check keyword density to make sure main topics appear naturally without accidental repetition or keyword stuffing.',
    },
  ],
  related: ['text-case-converter', 'text-to-pdf', 'ocr-image-to-text', 'resume-builder'],
  keywords: ['word counter', 'character counter', 'essay word count', 'reading time calculator'],
};
