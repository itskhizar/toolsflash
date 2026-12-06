export type ToolCategory = 'pdf' | 'image' | 'text' | 'qr' | 'calculator' | 'developer';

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
  h1: string;
  intro: string;
  shortDescription: string;
  icon: ToolIcon;
  badge?: string;
  howTo: string[]; // 3-5 steps (HowTo schema)
  faq: ToolFaqItem[]; // 4-6 items (FAQPage schema)
  related: string[]; // slugs
  keywords: string[];
  sections: ToolSection[]; // Unique educational content (300+ words per tool page)
}

export interface CategoryMeta {
  slug: ToolCategory;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  accentClass: string;
  badgeClass: string;
}

export const CATEGORIES: Record<ToolCategory, CategoryMeta> = {
  pdf: {
    slug: 'pdf',
    name: 'PDF & Document Tools',
    shortName: 'PDF & Docs',
    description:
      'Compress, merge, split, convert PDFs to Word or JPG, build ATS resumes, and generate invoices locally in your browser.',
    seoTitle: 'Free Online PDF & Document Tools — Private | ToolsFlash',
    seoDescription:
      'Compress PDF, merge, split, convert PDF to Word/JPG, Word to PDF, and create resumes & invoices locally with zero uploads.',
    accentClass: 'from-rose-600 to-orange-500',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  image: {
    slug: 'image',
    name: 'Image Tools',
    shortName: 'Image',
    description:
      'Compress, convert (PNG/JPG/WebP/HEIC), resize, and remove image backgrounds privately inside your browser.',
    seoTitle: 'Free Online Image Tools — Compress, Resize, Convert | ToolsFlash',
    seoDescription:
      'Compress, convert PNG/JPG/WebP, resize photos, convert iPhone HEIC to JPG, and remove backgrounds directly in your browser.',
    accentClass: 'from-emerald-600 to-teal-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  calculator: {
    slug: 'calculator',
    name: 'Finance & Everyday Calculators',
    shortName: 'Calculators',
    description:
      'High-precision loan/EMI, mortgage, percentage, BMI, age, currency, and unit converters built for instant everyday accuracy.',
    seoTitle: 'Free Online Calculators — Loan, EMI, Percentage, BMI | ToolsFlash',
    seoDescription:
      'Calculate loan & mortgage EMI, percentages, BMI, exact age, live currency rates, and metric/imperial units instantly online.',
    accentClass: 'from-amber-600 to-yellow-500',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  developer: {
    slug: 'developer',
    name: 'Developer & Security Tools',
    shortName: 'Developer',
    description:
      'Format & validate JSON, encode/decode Base64 strings & files, and generate cryptographically secure passwords offline.',
    seoTitle: 'Free Developer Tools — JSON, Base64, Password Gen | ToolsFlash',
    seoDescription:
      'Format JSON, encode or decode Base64 text and files, and generate secure random passwords 100% locally in your browser.',
    accentClass: 'from-zinc-700 to-zinc-900',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  text: {
    slug: 'text',
    name: 'Text & OCR Utilities',
    shortName: 'Text & OCR',
    description:
      'Extract text from images with OCR, count words & keyword density, convert text case, and export plain text to PDF.',
    seoTitle: 'Free Online Text & OCR Tools — Word Count & Case | ToolsFlash',
    seoDescription:
      'Run browser OCR (image to text), count words and reading time, convert text case, and turn notes into paginated PDFs.',
    accentClass: 'from-blue-600 to-cyan-500',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  qr: {
    slug: 'qr',
    name: 'QR Code Tools',
    shortName: 'QR Code',
    description:
      'Create permanent, high-resolution PNG & vector SVG QR codes for websites, guest Wi-Fi, email, and business cards.',
    seoTitle: 'Free QR Code Generator Online — PNG & SVG | ToolsFlash',
    seoDescription:
      'Generate crisp, customizable static QR codes in PNG and SVG formats directly in your browser. No tracking, no watermarks.',
    accentClass: 'from-violet-600 to-indigo-500',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
};
