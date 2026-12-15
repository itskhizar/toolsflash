import fs from 'node:fs';
import {
  auth as googleAuth,
  calendar as createCalendar,
} from 'googleapis/build/src/apis/calendar/index.js';
import { loadAutomationConfig } from './config';

export interface ScheduledBlogTopic {
  dayOffset: number; // 1 = tomorrow, 3 = +2 days (1-day gap), etc.
  seedKey: string;
  summary: string;
  targetToolSlug: string;
  primaryKeyword: string;
  pinterestBoard: string;
  intentNote: string;
}

/**
 * High-RPM / High-CTR alternate-day ToolsFlash editorial calendar (1-day gap between every post).
 * Scheduled at 6:30 PM PKT (13:30 UTC) to capture US morning, UK/EU afternoon, and PK/IN evening peaks.
 * Runs cleanly from tomorrow through January 4, 2027 (max 10 posts across the campaign window).
 */
export const ALTERNATE_DAY_SCHEDULE: ScheduledBlogTopic[] = [
  {
    dayOffset: 1,
    seedKey: 'tf-2026-day01-loan-emi',
    summary: 'Loan & EMI Calculator Guide: How Monthly Interest & Amortization Work (2026)',
    targetToolSlug: 'loan-emi-calculator',
    primaryKeyword: 'loan emi calculator guide',
    pinterestBoard: 'Personal Finance & Smart Calculators',
    intentNote: 'Ultra-High RPM finance/calculator guide; include informational YMYL disclaimer.',
  },
  {
    dayOffset: 3,
    seedKey: 'tf-2026-day03-csv-to-excel',
    summary: 'How to Convert CSV to Excel (.xlsx) Without Broken Characters or Formatting',
    targetToolSlug: 'csv-to-excel',
    primaryKeyword: 'convert csv to excel without broken characters',
    pinterestBoard: 'Excel & Spreadsheet Productivity',
    intentNote: 'High RPM + fills empty File & Spreadsheet Guides category (UTF-8 BOM & leading zeros).',
  },
  {
    dayOffset: 5,
    seedKey: 'tf-2026-day05-ats-resume',
    summary: 'ATS Resume Format Guide: How to Build a Job-Winning Resume PDF for Free',
    targetToolSlug: 'resume-builder',
    primaryKeyword: 'ats resume format guide',
    pinterestBoard: 'Resume & Career Templates',
    intentNote: 'High RPM + global career volume; compare US Letter vs A4 and link to CV Builder.',
  },
  {
    dayOffset: 7,
    seedKey: 'tf-2026-day07-pdf-to-word',
    summary: 'How to Convert PDF to Editable Word (.docx) Privately Without Uploading Files',
    targetToolSlug: 'pdf-to-word',
    primaryKeyword: 'convert pdf to word privately',
    pinterestBoard: 'PDF & Document Productivity Hacks',
    intentNote: 'High search volume & CTR; explain native text PDFs vs scanned OCR trade-offs honestly.',
  },
  {
    dayOffset: 9,
    seedKey: 'tf-2026-day09-heic-to-jpg',
    summary: 'How to Convert iPhone HEIC Photos to JPG or PNG in Seconds',
    targetToolSlug: 'heic-to-jpg',
    primaryKeyword: 'convert iphone heic photos to jpg',
    pinterestBoard: 'Blogging & Content Creation Tools',
    intentNote: 'High US/UK/EU iPhone + Windows compatibility demand; cover batch browser conversion.',
  },
  {
    dayOffset: 11,
    seedKey: 'tf-2026-day11-sign-pdf',
    summary: 'How to Sign a PDF Document Online Without Printing or Scanning',
    targetToolSlug: 'sign-pdf',
    primaryKeyword: 'sign a pdf document online free',
    pinterestBoard: 'PDF & Document Productivity Hacks',
    intentNote: 'High-intent business/remote work RPM; distinguish visual e-signature vs cryptographic cert.',
  },
  {
    dayOffset: 13,
    seedKey: 'tf-2026-day13-webp-vs-png-jpg',
    summary: 'WebP vs. PNG vs. JPG: Which Image Format Should You Use for Fast Websites?',
    targetToolSlug: 'image-converter',
    primaryKeyword: 'webp vs png vs jpg',
    pinterestBoard: 'Blogging & Content Creation Tools',
    intentNote: 'High SEO/blogger/dev comparison intent; link to Image Converter & Compress Image.',
  },
  {
    dayOffset: 15,
    seedKey: 'tf-2026-day15-json-formatter',
    summary: 'JSON Formatter & Validator Guide: How to Debug & Minify API Payloads Fast',
    targetToolSlug: 'json-formatter',
    primaryKeyword: 'json formatter and validator guide',
    pinterestBoard: 'Developer & Tech Productivity',
    intentNote: 'High developer RPM; emphasize zero server logging for sensitive API tokens.',
  },
  {
    dayOffset: 17,
    seedKey: 'tf-2026-day17-pdf-to-jpg',
    summary: 'How to Convert PDF to High-Resolution JPG or PNG Images Free (ZIP Export)',
    targetToolSlug: 'pdf-to-jpg',
    primaryKeyword: 'convert pdf to jpg high resolution free',
    pinterestBoard: 'PDF & Document Productivity Hacks',
    intentNote: 'Captures iLovePDF/TinyWow top non-brand keyword (673K US vol); compare 1.5x vs 2.5x scale & JPG vs PNG.',
  },
  {
    dayOffset: 19,
    seedKey: 'tf-2026-day19-background-remover-color',
    summary: 'How to Remove or Change Image Background Color Online Free (Transparent PNG)',
    targetToolSlug: 'background-remover',
    primaryKeyword: 'change image background color online free',
    pinterestBoard: 'Blogging & Content Creation Tools',
    intentNote: 'Captures live GSC striking-distance cluster (change image color, change png color online, colour replacer).',
  },
];

export interface PlannedCalendarSlot {
  topic: ScheduledBlogTopic;
  startIso: string; // e.g. 2026-12-16T18:30:00+05:00
  endIso: string; // 30-minute window
  description: string;
}

/**
 * Computes deterministic 6:30 PM PKT (13:30 UTC) alternate-day slots starting tomorrow,
 * strictly capped on or before `endDateIso` (default: 2027-01-04).
 */
export function buildCalendarSlots(baseDate: Date, endDateIso: string): PlannedCalendarSlot[] {
  const cutoff = new Date(`${endDateIso}T23:59:59+05:00`);
  // Determine today's PKT calendar date (UTC+5)
  const pktNow = new Date(baseDate.getTime() + 5 * 60 * 60 * 1000);
  const baseYear = pktNow.getUTCFullYear();
  const baseMonth = pktNow.getUTCMonth();
  const baseDay = pktNow.getUTCDate();

  const slots: PlannedCalendarSlot[] = [];

  for (const topic of ALTERNATE_DAY_SCHEDULE) {
    // 6:30 PM PKT == 13:30 UTC on the same calendar date
    const startUtc = new Date(Date.UTC(baseYear, baseMonth, baseDay + topic.dayOffset, 13, 30, 0));
    if (!Number.isNaN(cutoff.getTime()) && startUtc.getTime() > cutoff.getTime()) {
      break;
    }

    const endUtc = new Date(startUtc.getTime() + 30 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const pktDate = new Date(startUtc.getTime() + 5 * 60 * 60 * 1000);
    const dateStr = `${pktDate.getUTCFullYear()}-${pad(pktDate.getUTCMonth() + 1)}-${pad(
      pktDate.getUTCDate()
    )}`;

    const startIso = `${dateStr}T18:30:00+05:00`;
    const endIso = `${dateStr}T19:00:00+05:00`;
    // Keep endUtc referenced for sanity verification
    void endUtc;

    const description = [
      `Primary Keyword: ${topic.primaryKeyword}`,
      `Target Tool: ${topic.targetToolSlug}`,
      `Pinterest Board: ${topic.pinterestBoard}`,
      `Editorial Notes: ${topic.intentNote}`,
      `Schedule: 1-day gap cadence (6:30 PM PKT / 1:30 PM UTC) through ${endDateIso}`,
    ].join('\n');

    slots.push({ topic, startIso, endIso, description });
  }

  return slots;
}

export async function seedGoogleCalendar(opts?: { dryRun?: boolean }): Promise<void> {
  const config = loadAutomationConfig();
  const slots = buildCalendarSlots(new Date(), config.endDateIso);

  console.log(
    `[seed-calendar] Planned ${slots.length} alternate-day posts at 6:30 PM PKT (through ${config.endDateIso}):`
  );
  for (const slot of slots) {
    console.log(`  - ${slot.startIso} | ${slot.topic.summary} [${slot.topic.targetToolSlug}]`);
  }

  if (opts?.dryRun) {
    console.log('[seed-calendar] Dry run complete — no Google Calendar events were created.');
    return;
  }

  if (!fs.existsSync(config.googleServiceAccountPath)) {
    throw new Error(
      `Google Service Account JSON not found at ${config.googleServiceAccountPath}. ` +
        `Place your service account key there (it is gitignored) or run with --dry-run.`
    );
  }

  const auth = new googleAuth.GoogleAuth({
    keyFile: config.googleServiceAccountPath,
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });

  const calendar = createCalendar({ version: 'v3', auth });

  // Fetch existing events in the window to keep seeding 100% idempotent
  const existing = await calendar.events.list({
    calendarId: config.googleCalendarId,
    timeMin: new Date().toISOString(),
    timeMax: new Date(`${config.endDateIso}T23:59:59+05:00`).toISOString(),
    singleEvents: true,
    maxResults: 100,
  });

  const existingSeedKeys = new Set<string>();
  for (const ev of existing.data.items || []) {
    const key = ev.extendedProperties?.private?.toolsflashSeedKey;
    if (key) existingSeedKeys.add(key);
  }

  let createdCount = 0;
  let skippedCount = 0;

  for (const slot of slots) {
    if (existingSeedKeys.has(slot.topic.seedKey)) {
      console.log(`[seed-calendar] Already scheduled, skipping: ${slot.topic.summary}`);
      skippedCount += 1;
      continue;
    }

    await calendar.events.insert({
      calendarId: config.googleCalendarId,
      requestBody: {
        summary: slot.topic.summary,
        description: slot.description,
        start: {
          dateTime: slot.startIso,
          timeZone: 'Asia/Karachi',
        },
        end: {
          dateTime: slot.endIso,
          timeZone: 'Asia/Karachi',
        },
        colorId: '9', // Blueberry while pending; scheduler flips to Sage Green ("2") when published
        extendedProperties: {
          private: {
            toolsflashAutoBlog: 'true',
            toolsflashSeedKey: slot.topic.seedKey,
            targetToolSlug: slot.topic.targetToolSlug,
            published: 'false',
          },
        },
      },
    });
    createdCount += 1;
    console.log(`[seed-calendar] Created event: ${slot.startIso} — ${slot.topic.summary}`);
  }

  console.log(
    `[seed-calendar] Done. Created: ${createdCount}, Skipped (already present): ${skippedCount}.`
  );
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('automation/seedCalendar.ts');

if (isDirectExecution) {
  const dryRun = process.argv.includes('--dry-run');
  seedGoogleCalendar({ dryRun }).catch((err) => {
    console.error('[seed-calendar] Error:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
