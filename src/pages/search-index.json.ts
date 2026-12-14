import type { APIRoute } from 'astro';
import { LIVE_TOOL_CONFIGS } from '@/lib/tools-registry';
import { CATEGORIES, getCategoryUrl, getToolUrl } from '@/lib/tool-types';

export const prerender = true;

/**
 * Synonym map so natural queries like "photo to pdf", "join pdf",
 * "shrink photo", "mortgage payment", "mov to mp4", or "excel to csv" match instantly.
 */
const TOOL_SYNONYMS: Record<string, string[]> = {
  'merge-pdf': ['combine pdf', 'join pdf', 'append pdf', 'concat pdf', 'pdf combiner', 'binder'],
  'split-pdf': ['extract pdf pages', 'cut pdf', 'separate pdf', 'remove pdf pages', 'slice pdf'],
  'compress-pdf': ['shrink pdf', 'reduce pdf size', 'smaller pdf', 'pdf optimizer', 'email pdf'],
  'rotate-pdf': ['turn pdf', 'flip pdf', 'fix sideways pdf', 'rotate pdf pages'],
  'delete-pdf-pages': ['remove pages from pdf', 'drop pdf pages', 'cut pdf pages'],
  'sign-pdf': ['esign pdf', 'electronic signature', 'draw signature on pdf', 'fill and sign'],
  'jpg-to-pdf': ['image to pdf', 'photo to pdf', 'picture to pdf', 'png to pdf', 'jpeg to pdf', 'scan to pdf'],
  'pdf-to-jpg': ['pdf to image', 'pdf to png', 'pdf to photo', 'render pdf pages', 'export pdf images'],
  'pdf-to-word': ['pdf to docx', 'pdf to doc', 'editable word from pdf', 'convert pdf to word', 'export to word', 'word tool'],
  'word-to-pdf': ['docx to pdf', 'doc to pdf', 'microsoft word to pdf', 'convert word to pdf', 'word tool'],
  'compress-image': ['shrink image', 'reduce photo size', 'optimize image', 'compress jpg', 'compress png', 'compress webp', 'image optimizer', 'compress jpeg to 100kb', 'image compressor'],
  'image-converter': ['png to jpg', 'jpg to png', 'webp to png', 'png to webp', 'convert image format', 'image tool'],
  'resize-image': ['scale image', 'change photo dimensions', 'width height photo', 'thumbnail', 'image resize'],
  'crop-image': ['trim photo', 'cut image', 'aspect ratio crop', 'square crop', 'photo cropper', 'cropping tool', 'bg crop', 'image cropper'],
  'image-metadata-viewer': ['exif viewer', 'remove exif', 'strip photo metadata', 'gps photo info'],
  'svg-to-png': ['vector to png', 'rasterize svg', 'convert svg to image', 'svg exporter'],
  'heic-to-jpg': ['iphone photo to jpg', 'apple heic converter', 'heic to jpeg', 'heic to png'],
  'background-remover': ['remove bg', 'transparent png', 'cutout background', 'erase background', 'change image color', 'change png color', 'bg change color', 'color replacer'],
  'video-converter': ['mov to mp4', 'avi to mp4', 'mkv to mp4', 'webm to mp4', 'convert video format'],
  'mp4-to-mp3': ['video to mp3', 'extract mp3 audio', 'convert video to audio'],
  'compress-video': ['shrink video', 'reduce video size', 'smaller mp4', 'video optimizer'],
  'video-to-gif': ['mp4 to gif', 'make gif from video', 'animated gif maker', 'video to webp'],
  'qr-code-generator': ['make qr code', 'wifi qr', 'url qr', 'barcode', 'svg qr', 'static qr'],
  'ocr-image-to-text': ['extract text from photo', 'image to text', 'scan text', 'copy text from screenshot', 'tesseract'],
  'word-counter': ['character count', 'letter counter', 'reading time', 'keyword density', 'essay counter'],
  'text-case-converter': ['uppercase', 'lowercase', 'title case', 'sentence case', 'camel case', 'snake case'],
  'text-to-pdf': ['txt to pdf', 'notes to pdf', 'plain text pdf', 'create pdf from text'],
  'text-diff': ['compare text', 'diff checker', 'compare two files', 'find text differences'],
  'remove-duplicate-lines': ['dedupe list', 'unique lines', 'remove repeated rows', 'clean list'],
  'loan-emi-calculator': ['mortgage calculator', 'monthly payment', 'car loan', 'home loan', 'amortization'],
  'percentage-calculator': ['percent off', 'discount calculator', 'percent change', 'markup', 'margin'],
  'currency-converter': ['exchange rate', 'usd to eur', 'money converter', 'forex', 'fx rate'],
  'bmi-calculator': ['body mass index', 'healthy weight', 'ideal weight', 'height weight'],
  'age-calculator': ['birthday calculator', 'how old am i', 'date of birth', 'days lived'],
  'unit-converter': ['metric to imperial', 'cm to inches', 'kg to lbs', 'celsius to fahrenheit', 'miles to km', 'meter to feet', 'meters to feet', 'cubic inches to cubic feet'],
  'gpa-calculator': ['grade point average', 'college gpa', 'semester gpa', 'cumulative gpa'],
  'date-difference-calculator': ['days between dates', 'working days calculator', 'business days count', 'add days to date'],
  'salary-to-hourly-calculator': ['annual salary to hourly', 'hourly wage calculator', 'paycheck converter', 'monthly salary'],
  'time-to-days-converter': ['hours to days', 'minutes to days', 'seconds to days', 'duration converter'],
  'weather-forecast': ['live weather', '7 day forecast', 'local temperature', 'hourly rain', 'city weather'],
  'world-clock-timezone-converter': ['time zone converter', 'world time', 'est to utc', 'meeting planner', 'international clock'],
  'json-formatter': ['json beautifier', 'json validator', 'pretty print json', 'json minifier', 'lint json'],
  'csv-to-json': ['convert csv to json', 'parse csv array', 'spreadsheet to json'],
  'regex-tester': ['regular expression tester', 'test regex online', 'regex match groups', 'javascript regex'],
  'base64-encoder-decoder': ['encode base64', 'decode base64', 'data uri', 'b64 converter'],
  'password-generator': ['strong password', 'random password', 'secure passphrase', 'keygen'],
  'email-alias-generator': ['gmail dot trick', 'plus addressing', 'email alias', 'disposable alias'],
  'cv-builder': ['cv maker', 'free cv with photo', 'curriculum vitae pdf', 'multi page cv'],
  'resume-builder': ['cv maker', 'ats resume', 'create resume pdf', 'job application cv'],
  'invoice-generator': ['make invoice pdf', 'billing template', 'freelance invoice', 'receipt maker'],
  'csv-to-excel': ['csv to xlsx', 'convert csv to spreadsheet', 'open csv in excel'],
  'excel-to-csv': ['xlsx to csv', 'xls to csv', 'export excel sheet to csv'],
  'split-csv': ['chunk csv', 'divide large csv', 'break csv into files'],
};

export interface SearchIndexItem {
  slug: string;
  url: string;
  name: string;
  category: string;
  categoryName: string;
  categoryUrl: string;
  description: string;
  terms: string;
}

export const GET: APIRoute = async () => {
  const items: SearchIndexItem[] = LIVE_TOOL_CONFIGS.map((tool) => {
    const cat = CATEGORIES[tool.category];
    const synonyms = TOOL_SYNONYMS[tool.slug] || [];
    return {
      slug: tool.slug,
      url: getToolUrl(tool),
      name: tool.name,
      category: tool.category,
      categoryName: cat.shortName,
      categoryUrl: getCategoryUrl(tool.category),
      description: tool.shortDescription,
      terms: [tool.name, tool.slug.replace(/-/g, ' '), cat.name, ...tool.keywords, ...synonyms]
        .join(' ')
        .toLowerCase(),
    };
  });

  return new Response(JSON.stringify({ items }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
