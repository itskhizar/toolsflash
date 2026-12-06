import type { ToolConfig } from '@/lib/tool-types';

export const wordCounterConfig: ToolConfig = {
  slug: 'word-counter',
  name: 'Word Counter',
  category: 'text',
  seoTitle: 'Free Word Counter & Character Count Online | ToolsFlash',
  seoDescription:
    'Count words, characters (with and without spaces), sentences, paragraphs, reading time, and top keyword density instantaneously in your browser.',
  h1: 'Free Online Word & Character Counter',
  intro:
    'Instantly count words, characters, sentences, paragraphs, reading time, and top SEO keywords as you type or paste—100% locally in your browser so private essays and drafts stay completely yours.',
  shortDescription: 'Real-time word count, character count, reading time & keywords.',
  icon: 'word-count',
  howTo: [
    'Type directly into the editor or paste your article, essay, cover letter, or social media caption.',
    'Watch words, characters (with and without spaces), sentences, and paragraphs update instantaneously.',
    'Check estimated reading time (200 WPM) and speaking time (130 WPM) for presentations.',
    'Review the Top Keyword Density table to spot repetitive phrasing or optimize SEO articles.',
  ],
  faq: [
    {
      q: 'Is my essay, article, or client draft sent to a server?',
      a: 'Never. All text analysis executes locally inside your browser tab in real time—nothing you type or paste leaves your device.',
    },
    {
      q: 'How is reading time calculated?',
      a: 'Reading time uses an average silent adult reading pace of 200 words per minute (WPM), while speaking time uses a comfortable presentation pace of 130 WPM.',
    },
    {
      q: 'Does the character counter show counts both with and without spaces?',
      a: 'Yes! Both metrics are displayed side by side—essential for SEO meta descriptions (155 chars), Google titles (60 chars), X/Twitter posts, and university essay limits.',
    },
    {
      q: 'What is the Keyword Density section used for?',
      a: 'Writers and SEO specialists check keyword density to verify that target topics appear naturally without accidental keyword stuffing or repetitive words.',
    },
  ],
  related: ['text-case-converter', 'text-to-pdf', 'ocr-image-to-text'],
  keywords: ['word counter', 'character counter', 'essay word count', 'reading time calculator'],
  sections: [
    {
      heading: 'Essential Writing Metrics for Students, Bloggers, and Marketers',
      body: 'Whether you are hitting a 1,500-word college assignment target, keeping a meta description under 155 characters, or timing a 5-minute wedding speech, accurate live counts save constant switching between apps. ToolsFlash calculates every metric on every keystroke with zero lag.',
    },
    {
      heading: 'Built-In Keyword Density Analysis',
      body: 'Beyond raw totals, ToolsFlash filters out common English stop words ("the", "and", "is") and lists your top recurring content words alongside their exact percentage density so you can polish tone and SEO clarity effortlessly.',
    },
    {
      heading: 'Completely Private Writing Scratchpad',
      body: 'Confidential emails, unpublished manuscripts, and job applications stay strictly inside your local browser session.',
    },
  ],
};
