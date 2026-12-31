import {
  CATEGORIES,
  getToolUrl,
  type CategoryMeta,
  type RegisteredToolConfig,
  type ToolCategory,
  type ToolConfig,
} from '@/lib/tool-types';

// ============================================================================
// PDF Tools (9 existing + 11 new = 20)
// ============================================================================
import { compressPdfConfig } from '@/tools/compress-pdf/config';
import { mergePdfConfig } from '@/tools/merge-pdf/config';
import { splitPdfConfig } from '@/tools/split-pdf/config';
import { pdfToWordConfig } from '@/tools/pdf-to-word/config';
import { pdfToJpgConfig } from '@/tools/pdf-to-jpg/config';
import { jpgToPdfConfig } from '@/tools/jpg-to-pdf/config';
import { wordToPdfConfig } from '@/tools/word-to-pdf/config';
import { invoiceGeneratorConfig } from '@/tools/invoice-generator/config';
import { resumeBuilderConfig } from '@/tools/resume-builder/config';
import { cvBuilderConfig } from '@/tools/cv-builder/config';
import { rotatePdfConfig } from '@/tools/rotate-pdf/config';
import { deletePdfPagesConfig } from '@/tools/delete-pdf-pages/config';
import { signPdfConfig } from '@/tools/sign-pdf/config';
import { rearrangePdfConfig } from '@/tools/rearrange-pdf/config';
import { cropPdfConfig } from '@/tools/crop-pdf/config';
import { addPageNumbersPdfConfig } from '@/tools/add-page-numbers-pdf/config';
import { watermarkPdfConfig } from '@/tools/watermark-pdf/config';
import { protectPdfConfig } from '@/tools/protect-pdf/config';
import { unlockPdfConfig } from '@/tools/unlock-pdf/config';
import { pdfToPngConfig } from '@/tools/pdf-to-png/config';
import { extractPdfImagesConfig } from '@/tools/extract-pdf-images/config';

// ============================================================================
// Image Tools (5 existing + 18 new = 23)
// ============================================================================
import { compressImageConfig } from '@/tools/compress-image/config';
import { imageConverterConfig } from '@/tools/image-converter/config';
import { resizeImageConfig } from '@/tools/resize-image/config';
import { heicToJpgConfig } from '@/tools/heic-to-jpg/config';
import { backgroundRemoverConfig } from '@/tools/background-remover/config';
import { gifMakerConfig } from '@/tools/gif-maker/config';
import { cropImageConfig } from '@/tools/crop-image/config';
import { imageMetadataViewerConfig } from '@/tools/image-metadata-viewer/config';
import { svgToPngConfig } from '@/tools/svg-to-png/config';
import { flipImageConfig } from '@/tools/flip-image/config';
import { grayscaleImageConfig } from '@/tools/grayscale-image/config';
import { addBorderImageConfig } from '@/tools/add-border-image/config';
import { roundCropImageConfig } from '@/tools/round-crop-image/config';
import { addTextToImageConfig } from '@/tools/add-text-to-image/config';
import { combineImagesConfig } from '@/tools/combine-images/config';
import { splitImageConfig } from '@/tools/split-image/config';
import { photoCollageConfig } from '@/tools/photo-collage/config';
import { pixelateImageConfig } from '@/tools/pixelate-image/config';
import { webpToJpgConfig } from '@/tools/webp-to-jpg/config';
import { pngToJpgConfig } from '@/tools/png-to-jpg/config';
import { jpgToPngConfig } from '@/tools/jpg-to-png/config';
import { tiffToJpgConfig } from '@/tools/tiff-to-jpg/config';
import { avifToJpgConfig } from '@/tools/avif-to-jpg/config';
import { gifToPngConfig } from '@/tools/gif-to-png/config';

// ============================================================================
// Video & Audio Tools (10 new)
// ============================================================================
import { videoConverterConfig } from '@/tools/video-converter/config';
import { mp4ToMp3Config } from '@/tools/mp4-to-mp3/config';
import { compressVideoConfig } from '@/tools/compress-video/config';
import { videoToGifConfig } from '@/tools/video-to-gif/config';
import { extractAudioConfig } from '@/tools/extract-audio/config';
import { trimVideoConfig } from '@/tools/trim-video/config';
import { muteVideoConfig } from '@/tools/mute-video/config';
import { resizeVideoConfig } from '@/tools/resize-video/config';
import { audioConverterConfig } from '@/tools/audio-converter/config';
import { mp4ToWavConfig } from '@/tools/mp4-to-wav/config';

// ============================================================================
// Text Tools (4 existing + 5 new = 9)
// ============================================================================
import { wordCounterConfig } from '@/tools/word-counter/config';
import { textCaseConverterConfig } from '@/tools/text-case-converter/config';
import { textToPdfConfig } from '@/tools/text-to-pdf/config';
import { ocrImageToTextConfig } from '@/tools/ocr-image-to-text/config';
import { textDiffConfig } from '@/tools/text-diff/config';
import { removeDuplicateLinesConfig } from '@/tools/remove-duplicate-lines/config';
import { privacyPolicyNdaGeneratorConfig } from '@/tools/privacy-policy-nda-generator/config';
import { loremIpsumGeneratorConfig } from '@/tools/lorem-ipsum-generator/config';
import { findAndReplaceConfig } from '@/tools/find-and-replace/config';
import { slugGeneratorConfig } from '@/tools/slug-generator/config';

// ============================================================================
// Calculators (6 existing + 2 new = 8)
// ============================================================================
import { loanEmiCalculatorConfig } from '@/tools/loan-emi-calculator/config';
import { percentageCalculatorConfig } from '@/tools/percentage-calculator/config';
import { currencyConverterConfig } from '@/tools/currency-converter/config';
import { bmiCalculatorConfig } from '@/tools/bmi-calculator/config';
import { ageCalculatorConfig } from '@/tools/age-calculator/config';
import { unitConverterConfig } from '@/tools/unit-converter/config';
import { gpaCalculatorConfig } from '@/tools/gpa-calculator/config';
import { dateDifferenceCalculatorConfig } from '@/tools/date-difference-calculator/config';
import { salaryToHourlyCalculatorConfig } from '@/tools/salary-to-hourly-calculator/config';
import { timeToDaysConverterConfig } from '@/tools/time-to-days-converter/config';
import { weatherForecastConfig } from '@/tools/weather-forecast/config';
import { worldClockTimezoneConfig } from '@/tools/world-clock-timezone-converter/config';
import { poshanCalculatorConfig } from '@/tools/poshan-calculator/config';
import { chineseGenderPredictorConfig } from '@/tools/chinese-gender-predictor/config';
import { sunMoonRisingCalculatorConfig } from '@/tools/sun-moon-rising-calculator/config';
import { legalCostCalculatorConfig } from '@/tools/legal-cost-calculator/config';
import { childSupportEstimatorConfig } from '@/tools/child-support-estimator/config';
import { freelanceTaxCalculatorConfig } from '@/tools/freelance-tax-calculator/config';
import { solarSavingsCalculatorConfig } from '@/tools/solar-savings-calculator/config';

// ============================================================================
// Developer Tools (4 existing + 9 new = 13)
// ============================================================================
import { jsonFormatterConfig } from '@/tools/json-formatter/config';
import { base64Config } from '@/tools/base64-encoder-decoder/config';
import { passwordGeneratorConfig } from '@/tools/password-generator/config';
import { qrCodeGeneratorConfig } from '@/tools/qr-code-generator/config';
import { emailAliasGeneratorConfig } from '@/tools/email-alias-generator/config';
import { csvToJsonConfig } from '@/tools/csv-to-json/config';
import { regexTesterConfig } from '@/tools/regex-tester/config';
import { urlEncoderDecoderConfig } from '@/tools/url-encoder-decoder/config';
import { hashGeneratorConfig } from '@/tools/hash-generator/config';
import { uuidGeneratorConfig } from '@/tools/uuid-generator/config';
import { colorConverterConfig } from '@/tools/color-converter/config';
import { jsonToXmlConfig } from '@/tools/json-to-xml/config';
import { xmlToJsonConfig } from '@/tools/xml-to-json/config';
import { xmlToCsvConfig } from '@/tools/xml-to-csv/config';
import { aiTokenCostCalculatorConfig } from '@/tools/ai-token-cost-calculator/config';
import { utmRoasCalculatorConfig } from '@/tools/utm-roas-calculator/config';
import { codePlaygroundConfig } from '@/tools/code-playground/config';
import { aiPromptBuilderConfig } from '@/tools/ai-prompt-builder/config';

// ============================================================================
// Data & Spreadsheet Tools (4 new; Excel to PDF intentionally deferred)
// ============================================================================
import { csvToExcelConfig } from '@/tools/csv-to-excel/config';
import { excelToCsvConfig } from '@/tools/excel-to-csv/config';
import { splitCsvConfig } from '@/tools/split-csv/config';
import { splitExcelConfig } from '@/tools/split-excel/config';

const DEFAULT_LIBRARIES: Record<string, string> = {
  'compress-pdf': 'pdf-lib + pdfjs-dist',
  'merge-pdf': 'pdf-lib',
  'split-pdf': 'pdf-lib',
  'pdf-to-word': 'pdfjs-dist + docx',
  'pdf-to-jpg': 'pdfjs-dist + Canvas + jszip',
  'jpg-to-pdf': 'pdf-lib',
  'word-to-pdf': 'mammoth + jspdf',
  'invoice-generator': 'jspdf',
  'resume-builder': 'jspdf',
  'cv-builder': 'jspdf + HTML5 Canvas',
  'compress-image': 'browser-image-compression',
  'image-converter': 'HTML5 Canvas',
  'resize-image': 'HTML5 Canvas',
  'heic-to-jpg': 'heic2any',
  'background-remover': 'HTML5 Canvas',
  'ocr-image-to-text': 'tesseract.js',
  'word-counter': 'Pure TypeScript',
  'text-case-converter': 'Pure TypeScript',
  'text-to-pdf': 'jspdf',
  'loan-emi-calculator': 'Pure TypeScript',
  'percentage-calculator': 'Pure TypeScript',
  'currency-converter': 'Pure TypeScript',
  'bmi-calculator': 'Pure TypeScript',
  'age-calculator': 'Pure TypeScript',
  'unit-converter': 'Pure TypeScript',
  'json-formatter': 'Pure TypeScript',
  'base64-encoder-decoder': 'Web APIs',
  'password-generator': 'Web Crypto API',
  'qr-code-generator': 'qrcode',
  'email-alias-generator': 'Pure TypeScript',
  'weather-forecast': 'Open-Meteo Browser Fetch',
  'world-clock-timezone-converter': 'Intl.DateTimeFormat',
  'poshan-calculator': 'WHO 2006 LMS Tables (Pure TypeScript)',
  'chinese-gender-predictor': 'Intl Chinese Lunar Calendar (Pure TypeScript)',
  'sun-moon-rising-calculator': 'Meeus Solar/Lunar Ephemeris & Sidereal Ascendant (Pure TypeScript)',
  'ai-token-cost-calculator': 'Local BPE Heuristic & LLM Pricing Engine (Pure TypeScript)',
  'gif-maker': 'HTML5 Canvas + Pure TypeScript GIF89a LZW',
  'legal-cost-calculator': 'Pure TypeScript',
  'child-support-estimator': 'Pure TypeScript',
  'freelance-tax-calculator': 'Pure TypeScript',
  'utm-roas-calculator': 'Pure TypeScript',
  'code-playground': 'Sandboxed HTML5 iframe + Pure TypeScript',
  'ai-prompt-builder': 'Pure TypeScript (Local Regex + BPE Estimator)',
  'privacy-policy-nda-generator': 'Pure TypeScript',
  'solar-savings-calculator': 'Pure TypeScript',
};

const DEFAULT_APP_CATEGORY: Record<ToolCategory, string> = {
  pdf: 'UtilitiesApplication',
  image: 'MultimediaApplication',
  video: 'MultimediaApplication',
  text: 'UtilitiesApplication',
  calculator: 'UtilitiesApplication',
  developer: 'DeveloperApplication',
  data: 'BusinessApplication',
};

function registerTool(cfg: ToolConfig): RegisteredToolConfig {
  return {
    ...cfg,
    status: cfg.status ?? 'live',
    tier: cfg.tier ?? 'free',
    library: cfg.library ?? DEFAULT_LIBRARIES[cfg.slug] ?? 'Pure TypeScript',
    applicationCategory: cfg.applicationCategory ?? DEFAULT_APP_CATEGORY[cfg.category],
    source: cfg.source ?? 'registry',
  };
}

/**
 * SINGLE TYPED TOOL REGISTRY (87 total browser-only tools).
 *
 * - Visible HTML, JSON-LD, breadcrumbs, sitemap entries, search index, and
 *   internal links are ALL generated from `LIVE_TOOL_CONFIGS`.
 * - Only `status: 'live'` tools are routed, indexed, and linked.
 * - `status: 'planned'` tools are fully implemented & unit-tested; after editorial
 *   copy review, flip `status: 'planned'` -> `'live'` in that tool's config.ts.
 */
export const ALL_TOOL_CONFIGS: RegisteredToolConfig[] = [
  // PDF Tools
  mergePdfConfig,
  splitPdfConfig,
  compressPdfConfig,
  rotatePdfConfig,
  deletePdfPagesConfig,
  signPdfConfig,
  jpgToPdfConfig,
  pdfToJpgConfig,
  pdfToWordConfig,
  wordToPdfConfig,
  invoiceGeneratorConfig,
  resumeBuilderConfig,
  cvBuilderConfig,
  rearrangePdfConfig,
  cropPdfConfig,
  addPageNumbersPdfConfig,
  watermarkPdfConfig,
  protectPdfConfig,
  unlockPdfConfig,
  pdfToPngConfig,
  extractPdfImagesConfig,

  // Image Tools
  compressImageConfig,
  resizeImageConfig,
  cropImageConfig,
  imageConverterConfig,
  heicToJpgConfig,
  svgToPngConfig,
  imageMetadataViewerConfig,
  backgroundRemoverConfig,
  gifMakerConfig,
  flipImageConfig,
  grayscaleImageConfig,
  addBorderImageConfig,
  roundCropImageConfig,
  addTextToImageConfig,
  combineImagesConfig,
  splitImageConfig,
  photoCollageConfig,
  pixelateImageConfig,
  webpToJpgConfig,
  pngToJpgConfig,
  jpgToPngConfig,
  tiffToJpgConfig,
  avifToJpgConfig,
  gifToPngConfig,

  // Video & Audio Tools
  videoConverterConfig,
  mp4ToMp3Config,
  compressVideoConfig,
  videoToGifConfig,
  extractAudioConfig,
  trimVideoConfig,
  muteVideoConfig,
  resizeVideoConfig,
  audioConverterConfig,
  mp4ToWavConfig,

  // Text Tools
  wordCounterConfig,
  textCaseConverterConfig,
  textDiffConfig,
  removeDuplicateLinesConfig,
  textToPdfConfig,
  ocrImageToTextConfig,
  privacyPolicyNdaGeneratorConfig,
  loremIpsumGeneratorConfig,
  findAndReplaceConfig,
  slugGeneratorConfig,

  // Calculators
  loanEmiCalculatorConfig,
  percentageCalculatorConfig,
  gpaCalculatorConfig,
  dateDifferenceCalculatorConfig,
  salaryToHourlyCalculatorConfig,
  timeToDaysConverterConfig,
  weatherForecastConfig,
  worldClockTimezoneConfig,
  poshanCalculatorConfig,
  chineseGenderPredictorConfig,
  sunMoonRisingCalculatorConfig,
  legalCostCalculatorConfig,
  childSupportEstimatorConfig,
  freelanceTaxCalculatorConfig,
  solarSavingsCalculatorConfig,
  bmiCalculatorConfig,
  ageCalculatorConfig,
  currencyConverterConfig,
  unitConverterConfig,

  // Developer Tools
  jsonFormatterConfig,
  aiTokenCostCalculatorConfig,
  aiPromptBuilderConfig,
  codePlaygroundConfig,
  utmRoasCalculatorConfig,
  csvToJsonConfig,
  regexTesterConfig,
  base64Config,
  passwordGeneratorConfig,
  qrCodeGeneratorConfig,
  emailAliasGeneratorConfig,
  urlEncoderDecoderConfig,
  hashGeneratorConfig,
  uuidGeneratorConfig,
  colorConverterConfig,
  jsonToXmlConfig,
  xmlToJsonConfig,
  xmlToCsvConfig,

  // Data & Spreadsheet Tools
  csvToExcelConfig,
  excelToCsvConfig,
  splitCsvConfig,
  splitExcelConfig,
].map(registerTool);

/** Only status === 'live' tools are routed, in the sitemap, and internally linked. */
export const LIVE_TOOL_CONFIGS: RegisteredToolConfig[] = ALL_TOOL_CONFIGS.filter(
  (tool) => tool.status === 'live'
);

/** Built & unit-tested tools queued for phased editorial release (never routed yet). */
export const PLANNED_TOOL_CONFIGS: RegisteredToolConfig[] = ALL_TOOL_CONFIGS.filter(
  (tool) => tool.status === 'planned'
);

export function getToolConfigBySlug(slug: string): RegisteredToolConfig | undefined {
  return LIVE_TOOL_CONFIGS.find((tool) => tool.slug === slug);
}

export function getAnyToolConfigBySlug(slug: string): RegisteredToolConfig | undefined {
  return ALL_TOOL_CONFIGS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): RegisteredToolConfig[] {
  return LIVE_TOOL_CONFIGS.filter((tool) => tool.category === category);
}

export function getRelatedTools(slugs: string[]): RegisteredToolConfig[] {
  return slugs
    .map((slug) => LIVE_TOOL_CONFIGS.find((tool) => tool.slug === slug))
    .filter((tool): tool is RegisteredToolConfig => Boolean(tool));
}

export function getActiveCategories(): CategoryMeta[] {
  const used = new Set(LIVE_TOOL_CONFIGS.map((t) => t.category));
  return Object.values(CATEGORIES).filter((cat) => used.has(cat.slug));
}

/**
 * Resolves legacy flat tool URLs (e.g. `/merge-pdf`) to their canonical
 * category-scoped tool URL (`/pdf-tools/merge-pdf`) for HTTP 301 redirects.
 */
export function getLegacyToolRedirect(normalizedLowerPath: string): string | null {
  const slug = normalizedLowerPath.replace(/^\/+/, '');
  if (!slug || slug.includes('/')) return null;
  const tool = LIVE_TOOL_CONFIGS.find((t) => t.slug === slug);
  return tool ? getToolUrl(tool) : null;
}
