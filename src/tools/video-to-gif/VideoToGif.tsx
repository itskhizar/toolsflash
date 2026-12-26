import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, Sparkles } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  getExtensionFromName,
  parseTimestampToSeconds,
  runFfmpegJob,
  validateMediaFileSize,
} from '@/lib/ffmpeg-client';
import {
  buildVideoToGifArgs,
  GIF_FPS_OPTIONS,
  GIF_WIDTH_OPTIONS,
  MAX_GIF_DURATION_SEC,
  type GifFps,
  type GifOutputFormat,
  type GifWidth,
} from './logic';

interface AnimatedOutput {
  blob: Blob;
  filename: string;
  previewUrl: string;
  format: GifOutputFormat;
}

export const VideoToGif: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [format, setFormat] = useState<GifOutputFormat>('gif');
  const [startInput, setStartInput] = useState('0');
  const [durationSec, setDurationSec] = useState<number>(5);
  const [fps, setFps] = useState<GifFps>(10);
  const [width, setWidth] = useState<GifWidth>(480);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<AnimatedOutput | null>(null);

  useEffect(() => {
    return () => {
      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    };
  }, [output]);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    const file = files[0];
    if (!file) return;

    const check = validateMediaFileSize(file);
    if (!check.ok) {
      setError(check.error);
      setSourceFile(null);
      setSizeWarning(null);
      return;
    }

    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    setSourceFile(file);
    setSizeWarning(check.warning ?? null);
  };

  const handleReset = () => {
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setSourceFile(null);
    setSizeWarning(null);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleCreate = async () => {
    if (!sourceFile) return;
    setError(null);

    let startSec: number;
    try {
      startSec = parseTimestampToSeconds(startInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enter a valid start time.');
      return;
    }

    if (!Number.isFinite(durationSec) || durationSec < 0.5 || durationSec > MAX_GIF_DURATION_SEC) {
      setError(`Duration must be between 0.5 and ${MAX_GIF_DURATION_SEC} seconds.`);
      return;
    }

    setIsProcessing(true);
    setProgress(5);
    setProgressStage('Initializing FFmpeg WebAssembly...');

    const inputExt = getExtensionFromName(sourceFile.name, 'mp4');
    const outputExt = format === 'webp' ? 'webp' : 'gif';
    const outputMime = format === 'webp' ? 'image/webp' : 'image/gif';

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt,
        outputExt,
        outputMime,
        args: (inPath, outPath) =>
          buildVideoToGifArgs(inPath, outPath, {
            startSec,
            durationSec,
            fps,
            width,
            format,
          }),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'clip')}.${outputExt}`;
      setOutput({
        blob: result.blob,
        filename,
        previewUrl: URL.createObjectURL(result.blob),
        format,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert video clip.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="video/*,.mp4,.mov,.webm,.mkv"
        multiple={false}
        disabled={isProcessing}
        label="Drop an MP4, MOV, WebM, or MKV video here"
        hint="Renders palette-optimized GIF or animated WebP locally — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Clips up to 30 seconds and source videos up to
          200 MB (50 MB mobile warning) are supported locally with zero server uploads.
        </span>
      </div>

      {sizeWarning && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{sizeWarning}</span>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {sourceFile && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{sourceFile.name}</p>
              <p className="text-xs text-slate-500">Source size: {formatBytes(sourceFile.size)}</p>
            </div>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 disabled:opacity-50"
            >
              Change file
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setFormat('gif')}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                format === 'gif'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Animated GIF (.gif)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Custom 256-color palette (palettegen/paletteuse) — plays everywhere
              </p>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setFormat('webp')}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                format === 'webp'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Animated WebP (.webp)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Full 24-bit color and much smaller files for modern web browsers
              </p>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="gif-start" className="block text-xs font-semibold text-slate-700">
                Start Time (sec or MM:SS)
              </label>
              <input
                id="gif-start"
                type="text"
                value={startInput}
                disabled={isProcessing}
                onChange={(e) => setStartInput(e.target.value)}
                placeholder="0 or 00:05"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="gif-duration" className="block text-xs font-semibold text-slate-700">
                Duration (seconds, max {MAX_GIF_DURATION_SEC}s)
              </label>
              <input
                id="gif-duration"
                type="number"
                min={0.5}
                max={MAX_GIF_DURATION_SEC}
                step={0.5}
                value={durationSec}
                disabled={isProcessing}
                onChange={(e) => setDurationSec(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="gif-fps" className="block text-xs font-semibold text-slate-700">
                Frame Rate (FPS)
              </label>
              <select
                id="gif-fps"
                value={fps}
                disabled={isProcessing}
                onChange={(e) => setFps(Number(e.target.value) as GifFps)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {GIF_FPS_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f} FPS {f === 10 ? '(Recommended)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gif-width" className="block text-xs font-semibold text-slate-700">
                Output Width
              </label>
              <select
                id="gif-width"
                value={width}
                disabled={isProcessing}
                onChange={(e) => setWidth(Number(e.target.value) as GifWidth)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {GIF_WIDTH_OPTIONS.map((w) => (
                  <option key={w} value={w}>
                    {w} px {w === 480 ? '(Balanced)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {isProcessing
                ? 'Rendering animation...'
                : format === 'gif'
                  ? 'Create Animated GIF'
                  : 'Create Animated WebP'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3 text-center">
            <p className="mb-2 text-left text-xs font-semibold text-slate-600">
              Animated Preview ({output.format.toUpperCase()})
            </p>
            <img
              src={output.previewUrl}
              alt="Generated animation preview"
              className="mx-auto max-h-72 rounded-lg bg-slate-100 object-contain"
            />
          </div>

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={`Created ${width}px @ ${fps} FPS ${output.format.toUpperCase()} (${durationSec}s clip).`}
            buttonText={`Download ${output.format.toUpperCase()}`}
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default VideoToGif;
