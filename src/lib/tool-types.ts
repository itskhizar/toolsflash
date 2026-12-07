export type ToolCategory = 'pdf' | 'image' | 'text' | 'calculator' | 'developer';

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
  | 'invoice';

export interface ToolFaqItem {
  q: string;
  a: string;
}

export interface ToolSection {
  heading: string;
  body: string;
}

export interface ToolConfig {
  slug: string; // URL: /merge-pdf
  name: string;
  category: ToolCategory;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  h1: string; // includes primary keyword
  intro: string; // one-sentence purpose statement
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
  related: string[]; // 3-6 related tool slugs
  keywords: string[];
  sections?: ToolSection[]; // optional additional educational sections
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
      'Merge, split and convert PDF files in seconds - private, free and right in your browser.',
    longIntro:
      'Working with PDF files should never force you to upload contracts, tax records, or application packets to an unknown cloud server. ToolsFlash PDF Tools run directly in your web browser using client-side libraries, keeping every page strictly on your device from start to finish. Combine multiple files in any sequence with Merge PDF, extract exact chapters with Split PDF, shrink heavy attachments with Compress PDF, or convert between PDF, JPG, and Word documents cleanly. You can also build ATS-ready resumes and client invoices in minutes without creating an account, paying subscription fees, or seeing watermarks added to your downloads.',
    coverImage: '/images/categories/pdf-tools-browser.webp',
    coverAlt: 'ToolsFlash browser-side PDF Tools interface illustration',
    seoTitle: 'PDF Tools - Free Online PDF Utilities | ToolsFlash',
    seoDescription:
      'Merge, split, compress, and convert PDF files to Word or JPG, plus build resumes and invoices privately in your browser. Free and no signup.',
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
      'Compress, resize and convert images for the web, email and social media without quality surprises.',
    longIntro:
      'Large smartphone photos, incompatible iPhone HEIC files, and heavy PNG screenshots slow down websites, bounce back from email attachment limits, and stall portal forms. ToolsFlash Image Tools process your photos directly inside your browser using HTML5 Canvas and background Web Workers so personal pictures never leave your device. Reduce file size dramatically with before-and-after previews in Compress Image, switch cleanly between JPG, PNG, and modern WebP in Image Converter, resize dimensions to exact social media or print presets, convert Apple HEIC shots to universal JPGs, or erase solid backdrops cleanly with transparent PNG export.',
    coverImage: '/images/categories/image-tools-browser.webp',
    coverAlt: 'ToolsFlash browser-based Image Tools for compressing, resizing, and converting photos',
    seoTitle: 'Image Tools - Compress, Resize & Convert | ToolsFlash',
    seoDescription:
      'Compress, resize, convert JPG, PNG, WebP and HEIC photos, and remove solid backgrounds privately in your browser. Free and no signup.',
    accentClass: 'from-emerald-600 to-teal-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blogCategorySlugs: ['image-optimization', 'image-tools', 'images'],
  },
  text: {
    slug: 'text',
    urlSlug: 'text-tools',
    name: 'Text Tools',
    shortName: 'Text Tools',
    seeAllLabel: 'See all Text tools',
    description:
      'Count, clean, convert and format text quickly for writing, study and work.',
    longIntro:
      'Clean, well-structured text saves time across writing, studying, publishing, and daily office work. ToolsFlash Text Tools run right in your browser tab so unpublished drafts, essays, and scanned notes stay private on your own device. Track exact word counts, characters, reading time, and recurring keywords as you type in Word Counter, fix capitalization across Title Case, Sentence case, camelCase, and snake_case in Text Case Converter, or export plain notes into cleanly paginated documents with Text to PDF. When you need editable text from a screenshot or receipt, browser-based OCR reads your image locally while fetching only open-source language data on demand.',
    coverImage: '/images/categories/text-ocr-tools-browser.webp',
    coverAlt: 'ToolsFlash Text Tools for counting words, converting text case, and running browser OCR',
    seoTitle: 'Text Tools - Count, Format, Convert & OCR | ToolsFlash',
    seoDescription:
      'Count words and characters, convert text case, export plain text to PDF, and extract text from images with browser OCR. Fast and free.',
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
    description: 'Simple, accurate calculators for money, health and everyday math.',
    longIntro:
      'Clear, formula-verified calculators help you double-check everyday money, health, and measurement questions without building spreadsheets from scratch. ToolsFlash Calculators compute instant results directly in your browser with zero signups or paywalls. Model fixed-rate mortgages, car loans, and extra monthly payments with downloadable CSV schedules in the Loan & EMI Calculator, solve discounts, markups, and percent changes with the Percentage Calculator, check metric or imperial Body Mass Index and exact chronological age, or switch between imperial and metric units effortlessly. The Currency Converter fetches public mid-market exchange rates directly from your browser and automatically falls back to built-in offline reference rates.',
    coverImage: '/images/categories/calculators-finance-tools.webp',
    coverAlt: 'ToolsFlash Calculators for loan EMI, percentages, BMI, age, currency, and units',
    seoTitle: 'Calculators - Money, Health & Math Tools | ToolsFlash',
    seoDescription:
      'Simple, accurate online calculators for loan EMI, percentages, currency conversion, BMI, exact age, and unit conversions. Fast and free.',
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
    description: 'Handy utilities for formatting, encoding and testing - no setup needed.',
    longIntro:
      "Pasting production API payloads, encoded credentials, Wi-Fi details, or freshly generated passwords into server-hosted websites introduces avoidable security risks. ToolsFlash Developer Tools run locally inside your browser using native JavaScript and Web Crypto APIs, never logging or transmitting your input over the network. Pretty-print, validate, sort keys, and minify nested payloads in the JSON Formatter, encode and decode UTF-8 text or binary files in Base64 and URL-safe formats, generate high-entropy passwords backed by your browser's cryptographic random generator, and create permanent static PNG or vector SVG QR codes for URLs, email, and guest Wi-Fi with zero redirect tracking.",
    coverImage: '/images/categories/developer-security-tools.webp',
    coverAlt: 'ToolsFlash Developer Tools for JSON formatting, Base64 encoding, passwords, and QR codes',
    seoTitle: 'Developer Tools - JSON, Base64, Passwords & QR | ToolsFlash',
    seoDescription:
      'Format and validate JSON, encode Base64 strings or files, generate strong passwords, and create static QR codes privately in your browser.',
    accentClass: 'from-zinc-700 to-zinc-900',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    blogCategorySlugs: ['developer-tools', 'productivity', 'security'],
  },
};

export function getCategoryUrl(category: ToolCategory): string {
  return `/${CATEGORIES[category].urlSlug}`;
}
