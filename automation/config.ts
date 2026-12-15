import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..');

export type AutomationCmsBackend = 'auto' | 'directus' | 'postgres';
export type AutomationPostStatus = 'draft' | 'review' | 'published';

export interface AutomationConfig {
  siteUrl: string;
  googleCalendarId: string;
  googleServiceAccountPath: string;
  gscSiteUrl: string;
  directusUrl: string;
  directusToken: string;
  databaseUrl: string;
  geminiApiKey: string;
  geminiModel: string;
  semrushApiKey: string;
  astroDeployWebhookUrl: string;
  zapierPinterestWebhookUrl: string;
  cmsBackend: AutomationCmsBackend;
  requestedPostStatus: AutomationPostStatus;
  minSeoScore: number;
  minGapHours: number;
  endDateIso: string;
}

export interface ToolReference {
  slug: string;
  name: string;
  url: string;
  category: string;
  blogCategorySlug: string;
  board: string;
  library: string;
  summary: string;
  keywords: string[];
}

/**
 * Verified canonical live routes on toolsflash.org (matches src/data/tools.ts & src/lib/tool-types.ts).
 * Always link to category-scoped URLs to avoid unnecessary 301 hops.
 */
export const VERIFIED_TOOLS: ToolReference[] = [
  {
    slug: 'loan-emi-calculator',
    name: 'Loan & EMI Calculator',
    url: '/calculators/loan-emi-calculator',
    category: 'Calculators',
    blogCategorySlug: 'productivity',
    board: 'Personal Finance & Smart Calculators',
    library: 'Pure TypeScript amortization math',
    summary: 'Calculate monthly EMI, total interest, and downloadable CSV amortization schedules locally.',
    keywords: ['loan emi calculator', 'emi calculator', 'loan amortization', 'monthly interest calculator'],
  },
  {
    slug: 'salary-to-hourly-calculator',
    name: 'Salary to Hourly Calculator',
    url: '/calculators/salary-to-hourly-calculator',
    category: 'Calculators',
    blogCategorySlug: 'productivity',
    board: 'Personal Finance & Smart Calculators',
    library: 'Pure TypeScript',
    summary: 'Convert annual, monthly, or biweekly salary into an exact hourly rate.',
    keywords: ['salary to hourly', 'hourly wage calculator', 'paycheck calculator'],
  },
  {
    slug: 'gpa-calculator',
    name: 'GPA Calculator',
    url: '/calculators/gpa-calculator',
    category: 'Calculators',
    blogCategorySlug: 'productivity',
    board: 'Personal Finance & Smart Calculators',
    library: 'Pure TypeScript',
    summary: 'Compute semester and cumulative GPA on a 4.0 scale with weighted and unweighted grades.',
    keywords: ['gpa calculator', '4.0 scale', 'percentage to gpa', 'college gpa'],
  },
  {
    slug: 'percentage-calculator',
    name: 'Percentage Calculator',
    url: '/calculators/percentage-calculator',
    category: 'Calculators',
    blogCategorySlug: 'productivity',
    board: 'Personal Finance & Smart Calculators',
    library: 'Pure TypeScript',
    summary: 'Solve percentage increase, decrease, discounts, and ratios instantly.',
    keywords: ['percentage calculator', 'percent change', 'discount calculator'],
  },
  {
    slug: 'unit-converter',
    name: 'Unit Converter',
    url: '/calculators/unit-converter',
    category: 'Calculators',
    blogCategorySlug: 'productivity',
    board: 'Quick Math & Unit Conversion Charts',
    library: 'Pure TypeScript',
    summary: 'Convert length, weight, volume, area, speed, temperature, and data units accurately.',
    keywords: ['unit converter', 'metric to imperial', 'cubic inches to cubic feet'],
  },
  {
    slug: 'csv-to-excel',
    name: 'CSV to Excel Converter',
    url: '/file-tools/csv-to-excel',
    category: 'File Tools',
    blogCategorySlug: 'file-tools',
    board: 'Excel & Spreadsheet Productivity',
    library: 'SheetJS + PapaParse',
    summary: 'Convert UTF-8 CSV files into clean .xlsx Excel workbooks inside your browser with zero uploads.',
    keywords: ['csv to excel', 'convert csv to xlsx', 'utf-8 csv excel'],
  },
  {
    slug: 'excel-to-csv',
    name: 'Excel to CSV Converter',
    url: '/file-tools/excel-to-csv',
    category: 'File Tools',
    blogCategorySlug: 'file-tools',
    board: 'Excel & Spreadsheet Productivity',
    library: 'SheetJS',
    summary: 'Export single or multi-sheet Excel workbooks into clean UTF-8 CSV files locally.',
    keywords: ['excel to csv', 'xlsx to csv', 'export sheets to csv'],
  },
  {
    slug: 'split-csv',
    name: 'Split CSV Tool',
    url: '/file-tools/split-csv',
    category: 'File Tools',
    blogCategorySlug: 'file-tools',
    board: 'Excel & Spreadsheet Productivity',
    library: 'PapaParse + JSZip',
    summary: 'Split large CSV datasets by row count or equal parts while repeating header rows automatically.',
    keywords: ['split csv', 'split large csv file', 'chunk csv with headers'],
  },
  {
    slug: 'resume-builder',
    name: 'ATS Resume Builder',
    url: '/pdf-tools/resume-builder',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'Resume & Career Templates',
    library: 'jsPDF',
    summary: 'Build a clean, single-page ATS-friendly resume PDF in your browser with no signup or watermarks.',
    keywords: ['ats resume', 'resume builder', 'free resume pdf', 'ats resume format'],
  },
  {
    slug: 'cv-builder',
    name: 'CV Builder',
    url: '/pdf-tools/cv-builder',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'Resume & Career Templates',
    library: 'jsPDF + HTML5 Canvas',
    summary: 'Build a multi-page academic or international CV with optional headshot photo and A4/Letter PDF export.',
    keywords: ['cv builder', 'free cv online', 'multi-page cv pdf'],
  },
  {
    slug: 'pdf-to-word',
    name: 'PDF to Word Converter',
    url: '/pdf-tools/pdf-to-word',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'PDF & Document Productivity Hacks',
    library: 'pdfjs-dist + docx',
    summary: 'Convert text-based PDF files into editable OpenXML Word (.docx) documents locally in your browser.',
    keywords: ['pdf to word', 'convert pdf to docx', 'private pdf to word'],
  },
  {
    slug: 'word-to-pdf',
    name: 'Word to PDF Converter',
    url: '/pdf-tools/word-to-pdf',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'PDF & Document Productivity Hacks',
    library: 'mammoth + jsPDF',
    summary: 'Convert .docx Word documents into clean paginated PDF files directly on your device.',
    keywords: ['word to pdf', 'docx to pdf'],
  },
  {
    slug: 'sign-pdf',
    name: 'Sign PDF Online',
    url: '/pdf-tools/sign-pdf',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'PDF & Document Productivity Hacks',
    library: 'pdf-lib + HTML5 Canvas',
    summary: 'Draw, type, or upload a signature and embed it into any PDF locally without printing or scanning.',
    keywords: ['sign pdf', 'sign pdf online free', 'electronic signature pdf'],
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF',
    url: '/pdf-tools/compress-pdf',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'PDF & Document Productivity Hacks',
    library: 'pdf-lib + pdfjs-dist',
    summary: 'Shrink large PDF files with Lossless, Balanced, or Maximum compression locally.',
    keywords: ['compress pdf', 'reduce pdf file size', 'shrink pdf'],
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    url: '/pdf-tools/merge-pdf',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'PDF & Document Productivity Hacks',
    library: 'pdf-lib',
    summary: 'Combine and reorder multiple PDF documents into one clean file without server uploads.',
    keywords: ['merge pdf', 'combine pdf files'],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    url: '/pdf-tools/split-pdf',
    category: 'PDF Tools',
    blogCategorySlug: 'pdf-workflows',
    board: 'PDF & Document Productivity Hacks',
    library: 'pdf-lib',
    summary: 'Extract selected page ranges or individual pages from a PDF locally.',
    keywords: ['split pdf', 'extract pdf pages'],
  },
  {
    slug: 'heic-to-jpg',
    name: 'HEIC to JPG Converter',
    url: '/image-tools/heic-to-jpg',
    category: 'Image Tools',
    blogCategorySlug: 'image-optimization',
    board: 'Blogging & Content Creation Tools',
    library: 'heic2any + HTML5 Canvas',
    summary: 'Batch convert iPhone HEIC photos to JPG or PNG locally inside your browser.',
    keywords: ['heic to jpg', 'convert iphone heic', 'heic to png'],
  },
  {
    slug: 'image-converter',
    name: 'Image Converter (WebP / PNG / JPG)',
    url: '/image-tools/image-converter',
    category: 'Image Tools',
    blogCategorySlug: 'image-optimization',
    board: 'Blogging & Content Creation Tools',
    library: 'HTML5 Canvas',
    summary: 'Convert images cleanly between WebP, PNG, and JPG locally with quality control.',
    keywords: ['webp vs png vs jpg', 'image converter', 'convert to webp'],
  },
  {
    slug: 'compress-image',
    name: 'Compress Image',
    url: '/image-tools/compress-image',
    category: 'Image Tools',
    blogCategorySlug: 'image-optimization',
    board: 'Blogging & Content Creation Tools',
    library: 'browser-image-compression',
    summary: 'Shrink JPG, PNG, and WebP photos for fast web pages and email attachments locally.',
    keywords: ['compress image', 'reduce image file size', 'optimize webp'],
  },
  {
    slug: 'crop-image',
    name: 'Crop Image',
    url: '/image-tools/crop-image',
    category: 'Image Tools',
    blogCategorySlug: 'image-optimization',
    board: 'Blogging & Content Creation Tools',
    library: 'HTML5 Canvas',
    summary: 'Crop photos to exact pixel dimensions and 16:9, 1:1, 4:5, or 2:3 aspect ratios locally.',
    keywords: ['crop image', 'online image cropper'],
  },
  {
    slug: 'resize-image',
    name: 'Resize Image',
    url: '/image-tools/resize-image',
    category: 'Image Tools',
    blogCategorySlug: 'image-optimization',
    board: 'Blogging & Content Creation Tools',
    library: 'HTML5 Canvas',
    summary: 'Resize photos by exact pixel width/height or percentage locally.',
    keywords: ['resize image', 'image dimensions'],
  },
  {
    slug: 'ocr-image-to-text',
    name: 'Image to Text (OCR)',
    url: '/text-tools/ocr-image-to-text',
    category: 'Text Tools',
    blogCategorySlug: 'productivity',
    board: 'PDF & Document Productivity Hacks',
    library: 'tesseract.js',
    summary: 'Extract editable text from screenshots, photos, and scanned pages privately in your browser.',
    keywords: ['ocr', 'extract text from image', 'image to text'],
  },
  {
    slug: 'word-counter',
    name: 'Word Counter',
    url: '/text-tools/word-counter',
    category: 'Text Tools',
    blogCategorySlug: 'productivity',
    board: 'Blogging & Content Creation Tools',
    library: 'Pure TypeScript',
    summary: 'Count words, characters, sentences, and estimated reading time in real time.',
    keywords: ['word counter', 'character count'],
  },
  {
    slug: 'compress-video',
    name: 'Video Compressor',
    url: '/video-tools/compress-video',
    category: 'Video & Audio',
    blogCategorySlug: 'video-tools',
    board: 'Blogging & Content Creation Tools',
    library: 'ffmpeg.wasm',
    summary: 'Shrink MP4 video file size for email, Discord, and WhatsApp locally using FFmpeg WebAssembly.',
    keywords: ['compress video', 'shrink video file size', 'video compressor'],
  },
  {
    slug: 'video-converter',
    name: 'Video Converter',
    url: '/video-tools/video-converter',
    category: 'Video & Audio',
    blogCategorySlug: 'video-tools',
    board: 'Blogging & Content Creation Tools',
    library: 'ffmpeg.wasm',
    summary: 'Convert MOV, WebM, AVI, and MKV videos to universal MP4 locally in your browser.',
    keywords: ['video converter', 'mov to mp4', 'webm to mp4'],
  },
  {
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    url: '/developer-tools/qr-code-generator',
    category: 'Developer Tools',
    blogCategorySlug: 'developer-tools',
    board: 'Blogging & Content Creation Tools',
    library: 'qrcode',
    summary: 'Generate static, permanent PNG and vector SVG QR codes for URLs, Wi-Fi, and business cards.',
    keywords: ['qr code generator', 'svg qr code', 'custom qr code'],
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter & Validator',
    url: '/developer-tools/json-formatter',
    category: 'Developer Tools',
    blogCategorySlug: 'developer-tools',
    board: 'Developer & Tech Productivity',
    library: 'Native JSON API',
    summary: 'Beautify, validate, sort keys, and minify API JSON payloads locally without leaking tokens.',
    keywords: ['json formatter', 'json validator', 'minify json', 'debug api payload'],
  },
  {
    slug: 'csv-to-json',
    name: 'CSV to JSON Converter',
    url: '/developer-tools/csv-to-json',
    category: 'Developer Tools',
    blogCategorySlug: 'developer-tools',
    board: 'Developer & Tech Productivity',
    library: 'PapaParse',
    summary: 'Convert CSV files or pasted tables into clean structured JSON locally.',
    keywords: ['csv to json', 'parse csv to json'],
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    url: '/developer-tools/password-generator',
    category: 'Developer Tools',
    blogCategorySlug: 'developer-tools',
    board: 'Developer & Tech Productivity',
    library: 'Web Crypto API',
    summary: 'Generate high-entropy cryptographic passwords offline in your browser.',
    keywords: ['password generator', 'strong random password'],
  },
  {
    slug: 'email-alias-generator',
    name: 'Email Alias Generator',
    url: '/developer-tools/email-alias-generator',
    category: 'Developer Tools',
    blogCategorySlug: 'developer-tools',
    board: 'Developer & Tech Productivity',
    library: 'Pure TypeScript',
    summary: 'Generate Gmail plus (+tag) and dot privacy aliases locally to filter spam and track leaks.',
    keywords: ['gmail alias', 'email alias generator', 'gmail plus addressing'],
  },
];

export function loadAutomationConfig(): AutomationConfig {
  const rawBackend = (process.env.AUTOMATION_CMS_BACKEND || 'auto').trim().toLowerCase();
  const cmsBackend: AutomationCmsBackend =
    rawBackend === 'directus' || rawBackend === 'postgres' ? rawBackend : 'auto';

  const rawStatus = (process.env.AUTOMATION_POST_STATUS || 'draft').trim().toLowerCase();
  const requestedPostStatus: AutomationPostStatus =
    rawStatus === 'published' || rawStatus === 'review' ? rawStatus : 'draft';

  const serviceAccountRaw = (
    process.env.GOOGLE_SERVICE_ACCOUNT_PATH || './google-service-account.json'
  ).trim();

  return {
    siteUrl: (process.env.PUBLIC_SITE_URL || 'https://toolsflash.org').replace(/\/+$/, ''),
    googleCalendarId: (process.env.GOOGLE_CALENDAR_ID || 'primary').trim(),
    googleServiceAccountPath: path.isAbsolute(serviceAccountRaw)
      ? serviceAccountRaw
      : path.resolve(REPO_ROOT, serviceAccountRaw),
    gscSiteUrl: (process.env.GSC_SITE_URL || 'sc-domain:toolsflash.org').trim(),
    directusUrl: (process.env.DIRECTUS_URL || '').replace(/\/+$/, ''),
    directusToken: (process.env.DIRECTUS_TOKEN || '').trim(),
    databaseUrl: (process.env.DATABASE_URL || '').trim(),
    geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
    geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
    semrushApiKey: (process.env.SEMRUSH_API_KEY || '').trim(),
    astroDeployWebhookUrl: (process.env.ASTRO_DEPLOY_WEBHOOK_URL || '').trim(),
    zapierPinterestWebhookUrl: (process.env.ZAPIER_PINTEREST_WEBHOOK_URL || '').trim(),
    cmsBackend,
    requestedPostStatus,
    minSeoScore: Math.max(70, Number(process.env.AUTOMATION_MIN_SEO_SCORE || 85) || 85),
    minGapHours: Math.max(24, Number(process.env.AUTOMATION_MIN_GAP_HOURS || 40) || 40),
    endDateIso: (process.env.AUTOMATION_END_DATE || '2027-01-04').trim(),
  };
}

export function findPrimaryTool(topic: string, explicitSlug?: string): ToolReference {
  if (explicitSlug) {
    const clean = explicitSlug.replace(/^\/+|\/+$/g, '').split('/').pop() || '';
    const exact = VERIFIED_TOOLS.find(
      (t) => t.slug === clean || t.url.replace(/^\/+/, '') === explicitSlug.replace(/^\/+/, '')
    );
    if (exact) return exact;
  }

  const haystack = topic.toLowerCase();
  let bestTool = VERIFIED_TOOLS[0];
  let bestScore = -1;

  for (const tool of VERIFIED_TOOLS) {
    let score = 0;
    if (haystack.includes(tool.slug.replace(/-/g, ' '))) score += 6;
    if (haystack.includes(tool.name.toLowerCase())) score += 6;
    for (const kw of tool.keywords) {
      if (haystack.includes(kw.toLowerCase())) score += 4;
      const parts = kw.toLowerCase().split(/\s+/).filter((p) => p.length > 2);
      const matches = parts.filter((p) => haystack.includes(p)).length;
      if (parts.length > 0 && matches === parts.length) score += 3;
    }
    if (score > bestScore) {
      bestScore = score;
      bestTool = tool;
    }
  }

  return bestTool;
}

export function pickRelatedTools(primary: ToolReference, limit = 3): ToolReference[] {
  const sameCategory = VERIFIED_TOOLS.filter(
    (t) => t.slug !== primary.slug && t.category === primary.category
  );
  const crossCategory = VERIFIED_TOOLS.filter(
    (t) => t.slug !== primary.slug && t.category !== primary.category
  );
  return [...sameCategory, ...crossCategory].slice(0, limit);
}

export function isWithinCampaignWindow(now: Date, endDateIso: string): boolean {
  // End of day PKT (UTC+5) on the configured endDateIso (e.g., 2027-01-04T23:59:59+05:00)
  const cutoff = new Date(`${endDateIso}T23:59:59+05:00`);
  if (Number.isNaN(cutoff.getTime())) return true;
  return now.getTime() <= cutoff.getTime();
}
