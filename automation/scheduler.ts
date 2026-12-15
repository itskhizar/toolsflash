import fs from 'node:fs';
import {
  auth as googleAuth,
  calendar as createCalendar,
  type calendar_v3,
} from 'googleapis/build/src/apis/calendar/index.js';
import cron from 'node-cron';
import { isWithinCampaignWindow, loadAutomationConfig, type AutomationConfig } from './config';
import { publishPostToCms } from './cmsClient';
import { generateSeoGeoPost } from './generatePost';

export interface SchedulerCycleSummary {
  checkedAt: string;
  withinWindow: boolean;
  dueEventsFound: number;
  processedEventId?: string;
  publishedUrl?: string;
  postStatus?: string;
  skippedReason?: string;
}

function parseTargetToolFromDescription(description?: string | null): string | undefined {
  if (!description) return undefined;
  const match = description.match(/target\s*tool\s*:\s*([a-z0-9/-]+)/i);
  return match?.[1]?.trim();
}

async function triggerOptionalWebhook(
  label: string,
  url: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  if (!url.trim()) return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[scheduler] ${label} webhook returned HTTP ${res.status}`);
      return false;
    }
    console.log(`[scheduler] ${label} webhook triggered successfully.`);
    return true;
  } catch (err) {
    console.warn(`[scheduler] ${label} webhook failed:`, err instanceof Error ? err.message : err);
    return false;
  }
}

async function processDueEvent(
  calendar: calendar_v3.Calendar,
  config: AutomationConfig,
  event: calendar_v3.Schema$Event,
  dryRun: boolean
): Promise<SchedulerCycleSummary> {
  const checkedAt = new Date().toISOString();
  const topic = (event.summary || '').trim();
  const description = (event.description || '').trim();
  const eventId = event.id || '';

  if (!topic || !eventId) {
    return {
      checkedAt,
      withinWindow: true,
      dueEventsFound: 1,
      skippedReason: 'Calendar event missing summary or id.',
    };
  }

  const targetToolSlug =
    event.extendedProperties?.private?.targetToolSlug || parseTargetToolFromDescription(description);

  console.log(`[scheduler] Processing due event: "${topic}" (${eventId})`);

  const generated = await generateSeoGeoPost({
    topic,
    notes: description,
    targetToolSlug,
    config,
    saveImagesLocally: !config.directusUrl && Boolean(config.databaseUrl),
  });

  console.log(
    `[scheduler] Generated "/blog/${generated.article.slug}" | SEO Score: ${generated.policy.seoReport.score}/100 (${generated.policy.seoReport.grade}) | Words: ${generated.policy.seoReport.wordCount}`
  );

  if (generated.policy.blockingIssues.length > 0) {
    console.warn('[scheduler] Policy gate flagged blocking issues:', generated.policy.blockingIssues);
  }
  if (generated.policy.advisories.length > 0) {
    console.info('[scheduler] Editorial advisories:', generated.policy.advisories);
  }

  // AdSense & Google Spam Policy safeguard:
  // Only set status="published" when the user explicitly opted into published mode AND all quality gates pass.
  const finalStatus: 'draft' | 'published' = generated.policy.canAutoPublish ? 'published' : 'draft';

  if (dryRun) {
    console.log(
      `[scheduler] Dry run — would create post as "${finalStatus}" at ${config.siteUrl}/blog/${generated.article.slug}`
    );
    return {
      checkedAt,
      withinWindow: true,
      dueEventsFound: 1,
      processedEventId: eventId,
      publishedUrl: `${config.siteUrl}/blog/${generated.article.slug}`,
      postStatus: finalStatus,
    };
  }

  const receipt = await publishPostToCms({
    config,
    article: generated.article,
    status: finalStatus,
    coverBuffer: generated.cover.buffer,
    coverFilename: generated.cover.filename,
    localCoverPath: generated.cover.localPath,
    jsonLd: generated.jsonLd,
    wordCount: generated.policy.seoReport.wordCount,
    readingTimeMinutes: generated.policy.seoReport.readingTimeMinutes,
    publishDateIso: checkedAt,
  });

  console.log(
    `[scheduler] Saved to ${receipt.backend} (id=${receipt.id}, status=${receipt.status}): ${receipt.liveUrl}`
  );

  // Trigger Astro rebuild & Zapier Pinterest webhook ONLY when actually published live (never pin drafts!)
  if (receipt.status === 'published') {
    await triggerOptionalWebhook('Astro deploy', config.astroDeployWebhookUrl, {
      event: 'blog_published',
      slug: receipt.slug,
      url: receipt.liveUrl,
      timestamp: checkedAt,
    });

    await triggerOptionalWebhook('Zapier Pinterest', config.zapierPinterestWebhookUrl, {
      title: generated.article.pinterestTitle,
      description: generated.article.pinterestDescription,
      url: receipt.liveUrl,
      image_url: receipt.imageUrl,
      board: generated.article.pinterestBoard,
    });
  } else {
    console.log(
      '[scheduler] Saved as DRAFT for editorial review (skipping Astro rebuild & Pinterest webhook until published).'
    );
  }

  // Mark calendar event as processed (Sage Green colorId: "2") and append live URL + SEO score
  const statusNote = [
    '',
    '--- ToolsFlash Automation Receipt ---',
    `Status: ${receipt.status.toUpperCase()} (${receipt.backend})`,
    `Live URL: ${receipt.liveUrl}`,
    `SEO/GEO Score: ${generated.policy.seoReport.score}/100 (${generated.policy.seoReport.grade})`,
    `Processed At: ${checkedAt}`,
    ...(generated.policy.blockingIssues.length > 0
      ? [`Review Notes: ${generated.policy.blockingIssues.join(' | ')}`]
      : []),
  ].join('\n');

  await calendar.events.patch({
    calendarId: config.googleCalendarId,
    eventId,
    requestBody: {
      description: `${description}${statusNote}`.trim(),
      colorId: '2', // Sage Green
      extendedProperties: {
        private: {
          ...(event.extendedProperties?.private || {}),
          published: 'true',
          publishedUrl: receipt.liveUrl,
          publishedStatus: receipt.status,
          publishedAt: checkedAt,
        },
      },
    },
  });

  console.log(`[scheduler] Calendar event ${eventId} marked green (published=true).`);

  return {
    checkedAt,
    withinWindow: true,
    dueEventsFound: 1,
    processedEventId: eventId,
    publishedUrl: receipt.liveUrl,
    postStatus: receipt.status,
  };
}

/**
 * Runs a single poll cycle against Google Calendar.
 * Processes at most 1 due unpublished event per run to preserve cadence safety.
 */
export async function runSchedulerOnce(opts?: { dryRun?: boolean }): Promise<SchedulerCycleSummary> {
  const config = loadAutomationConfig();
  const now = new Date();
  const checkedAt = now.toISOString();

  if (!isWithinCampaignWindow(now, config.endDateIso)) {
    console.log(
      `[scheduler] Current date is past campaign end date (${config.endDateIso}). Skipping cleanly.`
    );
    return {
      checkedAt,
      withinWindow: false,
      dueEventsFound: 0,
      skippedReason: `Campaign window ended on ${config.endDateIso}.`,
    };
  }

  if (!fs.existsSync(config.googleServiceAccountPath)) {
    throw new Error(
      `Google Service Account file not found at ${config.googleServiceAccountPath}. ` +
        `Configure GOOGLE_SERVICE_ACCOUNT_PATH before running the scheduler.`
    );
  }

  const auth = new googleAuth.GoogleAuth({
    keyFile: config.googleServiceAccountPath,
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });
  const calendar = createCalendar({ version: 'v3', auth });

  // Look back 48 hours up to now so missed runs recover cleanly without bulk-publishing old backlogs
  const lookbackStart = new Date(now.getTime() - 48 * 60 * 60 * 1000);
  const listRes = await calendar.events.list({
    calendarId: config.googleCalendarId,
    timeMin: lookbackStart.toISOString(),
    timeMax: now.toISOString(),
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 25,
  });

  const dueEvents = (listRes.data.items || []).filter((ev) => {
    const startIso = ev.start?.dateTime;
    if (!startIso) return false;
    const isDue = new Date(startIso).getTime() <= now.getTime();
    const alreadyPublished = ev.extendedProperties?.private?.published === 'true';
    const isCancelled = ev.status === 'cancelled';
    return isDue && !alreadyPublished && !isCancelled;
  });

  if (dueEvents.length === 0) {
    console.log(`[scheduler] ${checkedAt} — No due unpublished events found.`);
    return {
      checkedAt,
      withinWindow: true,
      dueEventsFound: 0,
    };
  }

  // Strictly process 1 event per cycle so burst-publishing can never occur
  return processDueEvent(calendar, config, dueEvents[0], Boolean(opts?.dryRun));
}

let isCycleRunning = false;

export function startSchedulerDaemon(): void {
  const config = loadAutomationConfig();
  console.log(
    `[scheduler] Starting ToolsFlash auto-blog watcher (every 10 min, active through ${config.endDateIso}, mode=${config.requestedPostStatus})...`
  );

  const runSafely = async () => {
    if (isCycleRunning) {
      console.log('[scheduler] Previous cycle still in progress; skipping overlap.');
      return;
    }
    isCycleRunning = true;
    try {
      await runSchedulerOnce();
    } catch (err) {
      console.error('[scheduler] Cycle error:', err instanceof Error ? err.message : err);
    } finally {
      isCycleRunning = false;
    }
  };

  void runSafely();
  cron.schedule('*/10 * * * *', () => {
    void runSafely();
  });
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('automation/scheduler.ts');

if (isDirectExecution) {
  const runOnce = process.argv.includes('--once');
  const dryRun = process.argv.includes('--dry-run');

  if (runOnce) {
    runSchedulerOnce({ dryRun })
      .then((summary) => {
        console.log('[scheduler] Summary:', JSON.stringify(summary, null, 2));
      })
      .catch((err) => {
        console.error('[scheduler] Fatal error:', err instanceof Error ? err.message : err);
        process.exit(1);
      });
  } else {
    startSchedulerDaemon();
  }
}
