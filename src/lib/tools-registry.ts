import { CATEGORIES, type CategoryMeta, type ToolCategory, type ToolConfig } from './tool-types';

// Phase 1 — PDF Tools
import { compressPdfConfig } from '@/tools/compress-pdf/config';
import { mergePdfConfig } from '@/tools/merge-pdf/config';
import { splitPdfConfig } from '@/tools/split-pdf/config';
import { pdfToWordConfig } from '@/tools/pdf-to-word/config';
import { pdfToJpgConfig } from '@/tools/pdf-to-jpg/config';
import { jpgToPdfConfig } from '@/tools/jpg-to-pdf/config';
import { wordToPdfConfig } from '@/tools/word-to-pdf/config';

// Phase 1 — Image Tools
import { compressImageConfig } from '@/tools/compress-image/config';
import { imageConverterConfig } from '@/tools/image-converter/config';
import { resizeImageConfig } from '@/tools/resize-image/config';
import { heicToJpgConfig } from '@/tools/heic-to-jpg/config';
import { backgroundRemoverConfig } from '@/tools/background-remover/config';

// Phase 1 — Quick Utilities (QR, OCR, Text)
import { qrCodeGeneratorConfig } from '@/tools/qr-code-generator/config';
import { ocrImageToTextConfig } from '@/tools/ocr-image-to-text/config';
import { wordCounterConfig } from '@/tools/word-counter/config';
import { textCaseConverterConfig } from '@/tools/text-case-converter/config';
import { textToPdfConfig } from '@/tools/text-to-pdf/config';

// Phase 2 — High-RPM Calculators
import { loanEmiCalculatorConfig } from '@/tools/loan-emi-calculator/config';
import { percentageCalculatorConfig } from '@/tools/percentage-calculator/config';
import { currencyConverterConfig } from '@/tools/currency-converter/config';
import { bmiCalculatorConfig } from '@/tools/bmi-calculator/config';
import { ageCalculatorConfig } from '@/tools/age-calculator/config';
import { unitConverterConfig } from '@/tools/unit-converter/config';

// Phase 2 — Developer Tools
import { jsonFormatterConfig } from '@/tools/json-formatter/config';
import { base64Config } from '@/tools/base64-encoder-decoder/config';
import { passwordGeneratorConfig } from '@/tools/password-generator/config';

// Phase 2 — Document Builders
import { invoiceGeneratorConfig } from '@/tools/invoice-generator/config';
import { resumeBuilderConfig } from '@/tools/resume-builder/config';

/**
 * Single source of truth for all 28 ToolsFlash Phase 1 & Phase 2 tools.
 * Adding a new tool = create src/tools/<slug>/ + add config here + static import in [tool].astro.
 */
export const ALL_TOOL_CONFIGS: ToolConfig[] = [
  // Phase 1 PDF
  compressPdfConfig,
  mergePdfConfig,
  splitPdfConfig,
  pdfToWordConfig,
  pdfToJpgConfig,
  jpgToPdfConfig,
  wordToPdfConfig,
  // Phase 1 Image
  compressImageConfig,
  imageConverterConfig,
  resizeImageConfig,
  heicToJpgConfig,
  backgroundRemoverConfig,
  // Phase 2 High-RPM Finance & Calculators
  loanEmiCalculatorConfig,
  percentageCalculatorConfig,
  currencyConverterConfig,
  bmiCalculatorConfig,
  ageCalculatorConfig,
  unitConverterConfig,
  // Phase 2 Document Builders
  invoiceGeneratorConfig,
  resumeBuilderConfig,
  // Phase 1 Quick Utilities
  qrCodeGeneratorConfig,
  ocrImageToTextConfig,
  wordCounterConfig,
  textCaseConverterConfig,
  textToPdfConfig,
  // Phase 2 Developer Tools
  jsonFormatterConfig,
  base64Config,
  passwordGeneratorConfig,
];

export function getToolConfigBySlug(slug: string): ToolConfig | undefined {
  return ALL_TOOL_CONFIGS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): ToolConfig[] {
  return ALL_TOOL_CONFIGS.filter((tool) => tool.category === category);
}

export function getRelatedTools(slugs: string[]): ToolConfig[] {
  return slugs
    .map((slug) => ALL_TOOL_CONFIGS.find((tool) => tool.slug === slug))
    .filter((tool): tool is ToolConfig => Boolean(tool));
}

export function getActiveCategories(): CategoryMeta[] {
  const used = new Set(ALL_TOOL_CONFIGS.map((t) => t.category));
  return Object.values(CATEGORIES).filter((cat) => used.has(cat.slug));
}
