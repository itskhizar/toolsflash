import type { ToolSource, ToolStatus, ToolTier } from '@/config/features';

export type ToolCategory =
  | 'pdf'
  | 'image'
  | 'video'
  | 'text'
  | 'calculator'
  | 'developer'
  | 'data';

export type ToolIcon =
  | 'merge'
  | 'split'
  | 'image-pdf'
  | 'compress'
  | 'qr'
  | 'text-pdf'
  | 'pdf-compress'
  | 'pdf-jpg'
  | 'pdf-word'
  | 'word-pdf'
  | 'image-convert'
  | 'image-resize'
  | 'heic'
  | 'bg-remove'
  | 'ocr'
  | 'word-count'
  | 'text-case'
  | 'percent'
  | 'age'
  | 'loan'
  | 'bmi'
  | 'currency'
  | 'unit'
  | 'json'
  | 'base64'
  | 'password'
  | 'resume'
  | 'invoice'
  | 'rotate'
  | 'rearrange'
  | 'delete'
  | 'crop'
  | 'numbers'
  | 'watermark'
  | 'lock'
  | 'unlock'
  | 'sign'
  | 'extract-img'
  | 'flip'
  | 'grayscale'
  | 'border'
  | 'round-crop'
  | 'text-overlay'
  | 'combine'
  | 'grid-split'
  | 'collage'
  | 'pixelate'
  | 'metadata'
  | 'svg'
  | 'video'
  | 'audio'
  | 'trim'
  | 'mute'
  | 'gif'
  | 'diff'
  | 'lorem'
  | 'find-replace'
  | 'dedupe'
  | 'slug'
  | 'gpa'
  | 'date-diff'
  | 'xml'
  | 'csv'
  | 'url'
  | 'hash'
  | 'uuid'
  | 'regex'
  | 'color'
  | 'excel';

export interface ToolFaqItem {
  q: string;
  a: string;
}

export interface ToolSection {
  heading: string;
  body: string;
}

export interface ToolConfig {
  slug: string; // Flat keyword-first slug, routed at /<category-url>/<slug>
  name: string;
  category: ToolCategory;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  h1: string; // descriptive summary including primary keyword
  intro: string; // concise purpose statement (displayed in overview section below tool)
  shortDescription: string;
  icon: ToolIcon;
  badge?: string;
  privacyBadge?: string; // accurate per-tool privacy badge
  howTo: string[]; // 3-5 numbered steps (HowTo schema matches visible text)
  whyUse?: string[]; // 3-4 honest benefits
  tips?: string[]; // practical tips / best settings
  privacyNote?: string; // accurate per-tool privacy statement
  limitations?: string[]; // file size, formats, real edge cases
  faq: ToolFaqItem[]; // 4-6 real questions (FAQPage schema matches visible text)
  related: string[]; // 3-6 related LIVE tool slugs
  keywords: string[];
  sections?: ToolSection[]; // optional additional educational sections
  /** Typed registry metadata */
  status?: ToolStatus;
  tier?: ToolTier;
  library?: string;
  applicationCategory?: string;
  source?: ToolSource;
}

export interface RegisteredToolConfig extends ToolConfig {
  status: ToolStatus;
  tier: ToolTier;
  library: string;
  applicationCategory: string;
  source: ToolSource;
}

export interface CategoryMeta {
  slug: ToolCategory;
  urlSlug: string; // Canonical clean URL path without leading slash, e.g. "pdf-tools"
  name: string; // Consistent category name everywhere
  shortName: string;
  seeAllLabel: string; // e.g. "See all PDF tools"
  description: string; // Exact category mission blurb
  longIntro: string; // 80-150 words of unique helpful category copy
  coverImage: string;
  coverAlt: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  accentClass: string;
  badgeClass: string;
  blogCategorySlugs: string[]; // Preferred blog categories for topic-cluster linking
}

export const CATEGORIES: Record<ToolCategory, CategoryMeta> = {
  pdf: {
    slug: 'pdf',
    urlSlug: 'pdf-tools',
    name: 'PDF Tools',
    shortName: 'PDF Tools',
    seeAllLabel: 'See all PDF tools',
    description:
      'Merge, split, rotate, sign and convert PDF files in seconds - private, free and right in your browser.',
    longIntro:
      'Working with PDF files should never force you to upload contracts, tax records, or application packets to an unknown cloud server. ToolsFlash PDF Tools run directly in your web browser using client-side libraries, keeping every page strictly on your device from start to finish. Combine multiple files in any sequence with Merge PDF, extract exact chapters with Split PDF, shrink heavy attachments with Compress PDF, rotate sideways scans, remove unwanted pages, or add handwritten signatures cleanly. You can also convert between PDF, JPG, and Word documents or build ATS-ready resumes and client invoices with zero signups or watermarks.',
    coverImage: '/images/categories/pdf-tools-browser.webp',
    coverAlt: 'ToolsFlash browser-side PDF Tools interface illustration',
    seoTitle: 'PDF Tools - Free Online PDF Utilities | ToolsFlash',
    seoDescription:
      'Merge, split, compress, rotate, sign, and convert PDF files privately in your browser. Free online PDF tools with zero uploads or signup.',
    accentClass: 'from-rose-600 to-orange-500',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    blogCategorySlugs: ['pdf-guides', 'pdf-workflows', 'pdf'],
  },
  image: {
    slug: 'image',
    urlSlug: 'image-tools',
    name: 'Image Tools',
    shortName: 'Image Tools',
    seeAllLabel: 'See all Image tools',
    description:
      'Compress, resize, crop, inspect and convert images for web, email and social media privately.',
    longIntro:
      'Large smartphone photos, incompatible iPhone HEIC files, vector SVGs, multi-frame animations, and heavy PNG screenshots slow down websites and stall portal upload forms. ToolsFlash Image Tools process your photos directly inside your browser using HTML5 Canvas and background Web Workers so personal pictures never leave your device. Reduce file size with before-and-after previews in Compress Image, build watermark-free loops in GIF Maker, crop to exact aspect ratios, render high-DPI PNGs from vector SVGs, inspect or strip camera EXIF metadata, switch cleanly between JPG, PNG, WebP, and HEIC, or erase solid backdrops with transparent PNG export.',
    coverImage: '/images/categories/image-tools-browser.webp',
    coverAlt: 'ToolsFlash browser-based Image Tools for compressing, resizing, cropping, GIF creation, and converting photos',
    seoTitle: 'Image Tools — Compress, Crop, GIF & Convert | ToolsFlash',
    seoDescription:
      'Compress, crop, resize, create animated GIFs, convert JPG, PNG, WebP, HEIC & SVG, and inspect EXIF metadata locally in your browser. Zero uploads.',
    accentClass: 'from-emerald-600 to-teal-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blogCategorySlugs: ['image-optimization', 'image-tools', 'images'],
  },
  video: {
    slug: 'video',
    urlSlug: 'video-tools',
    name: 'Video & Audio',
    shortName: 'Video & Audio',
    seeAllLabel: 'See all Video & Audio tools',
    description:
      'Convert, compress, trim and extract audio from local video files right in your browser.',
    longIntro:
      'Converting a screen recording, shrinking a clip for email, turning a demo into an animated GIF, or extracting an MP3 soundtrack should not mean waiting on slow cloud queues or handing private recordings to third-party servers. ToolsFlash Video & Audio utilities run FFmpeg WebAssembly locally inside your browser tab, so your clips stay on your own computer or phone throughout processing. Convert MOV, WebM, AVI, and MKV files to universal MP4, reduce video bitrates with predictable quality presets, convert MP4 recordings to MP3 audio, and generate lightweight animated GIFs with clear memory caps and instant downloads.',
    coverImage: '/images/categories/video-audio-tools-browser.webp',
    coverAlt: 'ToolsFlash browser-based Video and Audio tools powered by FFmpeg WebAssembly',
    seoTitle: 'Free Browser Video & Audio Converters (FFmpeg) | ToolsFlash',
    seoDescription:
      'Convert MP4, MOV, WebM, AVI, and MKV videos or extract MP3 audio directly in your browser with FFmpeg WebAssembly. Zero uploads, free, no signup.',
    accentClass: 'from-violet-600 to-purple-500',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    blogCategorySlugs: ['video-tools', 'audio-tools', 'media'],
  },
  text: {
    slug: 'text',
    urlSlug: 'text-tools',
    name: 'Text Tools',
    shortName: 'Text Tools',
    seeAllLabel: 'See all Text tools',
    description:
      'Count, compare, clean, convert and format text quickly for writing, editing, study and work.',
    longIntro:
      'Clean, well-structured text saves time across writing, compliance drafting, studying, publishing, and daily office work. ToolsFlash Text Tools run right in your browser tab so unpublished drafts, NDAs, privacy policies, essays, and scanned notes stay private on your own device. Track exact word counts, characters, reading time, and recurring keywords in Word Counter, generate starter GDPR, CCPA, and AdSense Privacy Policies or Mutual and One-Way NDAs locally, compare two revisions side by side in Text Diff, strip repeated lines, fix capitalization in Text Case Converter, export notes with Text to PDF, or run local OCR on screenshots.',
    coverImage: '/images/categories/text-ocr-tools-browser.webp',
    coverAlt: 'ToolsFlash Text Tools for counting words, drafting privacy policies and NDAs, comparing text diffs, and OCR',
    seoTitle: 'Text Tools — Count, Diff, OCR, Policy & NDA | ToolsFlash',
    seoDescription:
      'Count words, compare text diffs, draft GDPR/AdSense privacy policies & NDAs, clean duplicate lines, export text to PDF, and run local OCR free.',
    accentClass: 'from-blue-600 to-cyan-500',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    blogCategorySlugs: ['text-tools', 'productivity', 'writing'],
  },
  calculator: {
    slug: 'calculator',
    urlSlug: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    seeAllLabel: 'See all Calculators',
    description: 'Simple, accurate calculators for money, school, dates, health and everyday math.',
    longIntro:
      'Clear, formula-verified calculators help you answer money, tax, legal budgeting, home solar, health, schedule, and everyday math questions without building spreadsheets from scratch. ToolsFlash Calculators compute instant results directly in your browser with zero signups, lead spam, or data uploads. Estimate US 1099 freelance self-employment taxes, compare attorney retainers and 50/50 child support models, forecast 25-year solar panel payback, model fixed-rate mortgage EMI with CSV amortization schedules, check WHO Poshan child growth Z-scores, convert salary to hourly wages, or track global world clock time zones effortlessly.',
    coverImage: '/images/categories/calculators-finance-tools.webp',
    coverAlt: 'ToolsFlash Calculators for freelance tax, legal cost, child support, solar savings, loan EMI, Poshan growth, and world clock',
    seoTitle: 'Calculators — Tax, Legal, Solar, Loan & Math | ToolsFlash',
    seoDescription:
      'Free browser calculators for 1099 freelance tax, legal costs, child support, solar payback, loan EMI, salary, WHO Poshan growth, GPA, and world time.',
    accentClass: 'from-amber-600 to-yellow-500',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    blogCategorySlugs: ['calculators', 'finance', 'productivity'],
  },
  developer: {
    slug: 'developer',
    urlSlug: 'developer-tools',
    name: 'Developer Tools',
    shortName: 'Developer Tools',
    seeAllLabel: 'See all Developer tools',
    description: 'Handy utilities for formatting, converting, encoding and testing - no setup needed.',
    longIntro:
      "Pasting production API payloads, LLM prompts, campaign budgets, regex patterns, encoded credentials, or freshly generated passwords into server-hosted sites introduces avoidable privacy risks. ToolsFlash Developer Tools run locally inside your browser using native JavaScript and Web Crypto APIs, never logging or transmitting your input over the network. Pretty-print and sort nested JSON payloads, estimate monthly OpenAI, Claude, and Gemini API token spend, build GA4-compliant UTM tracking links and break-even Ad ROAS sheets, convert CSV to JSON, test live regex capture groups, encode Base64, generate high-entropy passwords, and create permanent PNG or SVG QR codes.",
    coverImage: '/images/categories/developer-security-tools.webp',
    coverAlt: 'ToolsFlash Developer and Marketing Tools for JSON, UTM and ROAS, AI token costs, regex, Base64, and QR codes',
    seoTitle: 'Developer & Marketing Tools — JSON, UTM, AI | ToolsFlash',
    seoDescription:
      'Format JSON, build GA4 UTM links, calculate Ad ROAS & LLM API token costs, test regex, encode Base64, generate passwords & static QR codes locally.',
    accentClass: 'from-zinc-700 to-zinc-900',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    blogCategorySlugs: ['developer-tools', 'productivity', 'security'],
  },
  data: {
    slug: 'data',
    urlSlug: 'file-tools',
    name: 'File Tools',
    shortName: 'File Tools',
    seeAllLabel: 'See all File tools',
    description:
      'Convert and split CSV and Excel spreadsheet files cleanly in your browser with zero uploads.',
    longIntro:
      'Customer exports, inventory sheets, accounting ledgers, and CRM imports often contain sensitive records that should never be uploaded to third-party conversion servers. ToolsFlash File Tools parse and generate real Excel (.xlsx) and RFC-4180 CSV files directly inside your browser using SheetJS and PapaParse. Convert raw CSV downloads into formatted Excel workbooks, export single or multi-sheet Excel workbooks to UTF-8 CSV archives, and split oversized CSV datasets into manageable chunks with repeated header rows so imports succeed smoothly across analytics, email, and database platforms.',
    coverImage: '/images/categories/data-spreadsheet-tools-browser.webp',
    coverAlt: 'ToolsFlash browser-based File Tools for CSV and Excel conversion and splitting',
    seoTitle: 'File Tools - CSV & Excel Spreadsheet Online | ToolsFlash',
    seoDescription:
      'Convert CSV to Excel, export Excel to CSV, and split large CSV files into clean chunks directly in your browser. Zero uploads and free.',
    accentClass: 'from-cyan-600 to-sky-600',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    blogCategorySlugs: ['file-tools', 'data-tools', 'spreadsheets', 'productivity'],
  },
};

export function getCategoryUrl(category: ToolCategory): string {
  return `/${CATEGORIES[category].urlSlug}`;
}

export function getToolUrl(tool: Pick<ToolConfig, 'slug' | 'category'>): string {
  return `/${CATEGORIES[tool.category].urlSlug}/${tool.slug}`;
}
