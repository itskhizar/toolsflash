import { FEATURES } from '@/config/features';

/**
 * Lazy-loaded, single-threaded FFmpeg.wasm loader.
 *
 * Uses `@ffmpeg/core` (single-threaded ESM) rather than `core-mt` so the site
 * does NOT require Cross-Origin-Embedder-Policy (COEP) headers—preserving full
 * compatibility with Google AdSense iframes while still running 100% locally in
 * the user's browser tab.
 */
export interface FfmpegRunOptions {
  inputFile: File;
  inputExt: string;
  outputExt: string;
  args: (inputPath: string, outputPath: string) => string[];
  outputMime: string;
  onProgress?: (percent: number, stage: string) => void;
}

export interface FfmpegRunResult {
  blob: Blob;
  sizeBytes: number;
}

const CORE_CDN_BASES = [
  'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm',
  'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm',
];

type FfmpegInstance = import('@ffmpeg/ffmpeg').FFmpeg;

let cachedFfmpeg: FfmpegInstance | null = null;
let loadPromise: Promise<FfmpegInstance> | null = null;

export const VIDEO_SOFT_LIMIT_BYTES = FEATURES.videoSoftWarningMb * 1024 * 1024;
export const VIDEO_HARD_LIMIT_BYTES = FEATURES.videoHardLimitMb * 1024 * 1024;

export function validateMediaFileSize(file: File): { ok: true; warning?: string } | { ok: false; error: string } {
  if (file.size === 0) {
    return { ok: false, error: 'The selected file is empty (0 bytes). Please choose a valid media file.' };
  }
  if (file.size > VIDEO_HARD_LIMIT_BYTES) {
    return {
      ok: false,
      error: `This file is ${(file.size / (1024 * 1024)).toFixed(1)} MB, which exceeds the ${FEATURES.videoHardLimitMb} MB browser memory limit. Trim or compress it on desktop first to prevent your browser tab from crashing.`,
    };
  }
  if (file.size > VIDEO_SOFT_LIMIT_BYTES) {
    return {
      ok: true,
      warning: `Large media file (${(file.size / (1024 * 1024)).toFixed(1)} MB). Browser encoding runs locally on your CPU and may be slow or run out of memory on mobile devices.`,
    };
  }
  return { ok: true };
}

export function getExtensionFromName(filename: string, fallback = 'mp4'): string {
  const match = filename.toLowerCase().match(/\.([a-z0-9]{2,5})$/);
  return match ? match[1] : fallback;
}

export function formatSecondsToTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = (safe % 60).toFixed(2).padStart(5, '0');
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${secs}`;
}

export function parseTimestampToSeconds(input: string): number {
  const trimmed = input.trim();
  if (!trimmed) return 0;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return Math.max(0, parseFloat(trimmed));
  }
  const parts = trimmed.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) {
    throw new Error('Use seconds (e.g. 15) or HH:MM:SS format (e.g. 00:01:30).');
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  throw new Error('Invalid time format. Use SS, MM:SS, or HH:MM:SS.');
}

async function getFfmpeg(onProgress?: (percent: number, stage: string) => void): Promise<FfmpegInstance> {
  if (cachedFfmpeg && cachedFfmpeg.loaded) {
    return cachedFfmpeg;
  }
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    onProgress?.(5, 'Downloading browser FFmpeg WebAssembly engine (~30 MB, cached after first load)...');
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
      import('@ffmpeg/ffmpeg'),
      import('@ffmpeg/util'),
    ]);

    const ffmpeg = new FFmpeg();
    let lastError: unknown;

    for (const baseUrl of CORE_CDN_BASES) {
      try {
        const coreURL = await toBlobURL(`${baseUrl}/ffmpeg-core.js`, 'text/javascript');
        const wasmURL = await toBlobURL(`${baseUrl}/ffmpeg-core.wasm`, 'application/wasm');
        await ffmpeg.load({ coreURL, wasmURL });
        cachedFfmpeg = ffmpeg;
        return ffmpeg;
      } catch (err) {
        lastError = err;
      }
    }

    loadPromise = null;
    throw new Error(
      `Could not load the FFmpeg WebAssembly engine in this browser. Check your connection and try again. (${
        lastError instanceof Error ? lastError.message : 'WASM load failed'
      })`
    );
  })();

  return loadPromise;
}

export async function runFfmpegJob(options: FfmpegRunOptions): Promise<FfmpegRunResult> {
  const { inputFile, inputExt, outputExt, args, outputMime, onProgress } = options;

  const sizeCheck = validateMediaFileSize(inputFile);
  if (!sizeCheck.ok) {
    throw new Error(sizeCheck.error);
  }

  const ffmpeg = await getFfmpeg(onProgress);
  const { fetchFile } = await import('@ffmpeg/util');

  const jobId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const safeInExt = inputExt.replace(/[^a-z0-9]/gi, '') || 'bin';
  const safeOutExt = outputExt.replace(/[^a-z0-9]/gi, '') || 'mp4';
  const inputPath = `in-${jobId}.${safeInExt}`;
  const outputPath = `out-${jobId}.${safeOutExt}`;

  const progressHandler = ({ progress }: { progress: number }) => {
    const pct = Math.min(96, Math.max(15, Math.round(15 + progress * 80)));
    onProgress?.(pct, 'Processing media locally in your browser...');
  };

  ffmpeg.on('progress', progressHandler);

  try {
    onProgress?.(12, 'Reading media file into browser memory...');
    await ffmpeg.writeFile(inputPath, await fetchFile(inputFile));

    const cliArgs = args(inputPath, outputPath);
    onProgress?.(18, 'Encoding locally with FFmpeg WebAssembly...');
    const exitCode = await ffmpeg.exec(cliArgs);
    if (exitCode !== 0) {
      throw new Error(
        'FFmpeg could not convert this file. The file may be corrupted, DRM-protected, or use an unsupported codec.'
      );
    }

    onProgress?.(97, 'Finalizing output file...');
    const raw = await ffmpeg.readFile(outputPath);
    const bytes = raw instanceof Uint8Array ? new Uint8Array(raw) : new TextEncoder().encode(String(raw));
    if (bytes.byteLength === 0) {
      throw new Error('The converted output was empty. Please check your settings or try another source file.');
    }

    onProgress?.(100, 'Complete');
    const blob = new Blob([bytes], { type: outputMime });
    return { blob, sizeBytes: blob.size };
  } finally {
    ffmpeg.off('progress', progressHandler);
    await ffmpeg.deleteFile(inputPath).catch(() => {});
    await ffmpeg.deleteFile(outputPath).catch(() => {});
  }
}
