import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Info, Scissors } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  formatSecondsToTimestamp,
  getExtensionFromName,
  parseTimestampToSeconds,
  runFfmpegJob,
  validateMediaFileSize,
} from '@/lib/ffmpeg-client';
import { buildTrimVideoArgs } from './logic';

interface TrimmedOutput {
  blob: Blob;
  filename: string;
  previewUrl: string;
  clipDurationSec: number;
  accurate: boolean;
}

const MIME_BY_EXT: Record<string, string> = {
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
};

export const TrimVideo: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [startInput, setStartInput] = useState('00:00:00');
  const [endInput, setEndInput] = useState('00:00:10');
  const [accurate, setAccurate] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<TrimmedOutput | null>(null);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    };
  }, [sourceUrl, output]);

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

    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    setVideoDuration(null);
    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
    setSizeWarning(check.warning ?? null);
    setStartInput('00:00:00');
    setEndInput('00:00:10');
  };

  const handleReset = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setSourceFile(null);
    setSourceUrl(null);
    setVideoDuration(null);
    setSizeWarning(null);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleMetadataLoaded = () => {
    const dur = videoRef.current?.duration;
    if (dur && Number.isFinite(dur) && dur > 0) {
      setVideoDuration(dur);
      setEndInput(formatSecondsToTimestamp(Math.min(dur, Math.max(1, dur))));
    }
  };

  const handleCapturePlayhead = (target: 'start' | 'end') => {
    const cur = videoRef.current?.currentTime;
    if (typeof cur !== 'number' || !Number.isFinite(cur)) return;
    const formatted = formatSecondsToTimestamp(cur);
    if (target === 'start') setStartInput(formatted);
    else setEndInput(formatted);
  };

  const handleTrim = async () => {
    if (!sourceFile) return;
    setError(null);

    let startSec: number;
    let endSec: number;
    try {
      startSec = parseTimestampToSeconds(startInput);
      endSec = parseTimestampToSeconds(endInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enter valid timestamps.');
      return;
    }

    if (endSec <= startSec) {
      setError('End time must be later than Start time.');
      return;
    }

    setIsProcessing(true);
    setProgress(5);
    setProgressStage('Initializing FFmpeg WebAssembly...');

    const inputExt = getExtensionFromName(sourceFile.name, 'mp4');
    const outputExt = accurate ? 'mp4' : inputExt;
    const outputMime = accurate ? 'video/mp4' : (MIME_BY_EXT[inputExt] ?? 'video/mp4');

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt,
        outputExt,
        outputMime,
        args: (inPath, outPath) => buildTrimVideoArgs(inPath, outPath, startSec, endSec, accurate),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'video')}-trimmed.${outputExt}`;
      setOutput({
        blob: result.blob,
        filename,
        previewUrl: URL.createObjectURL(result.blob),
        clipDurationSec: Number((endSec - startSec).toFixed(2)),
        accurate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to trim video file.');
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
        label="Drop an MP4, MOV, WebM, or MKV video to trim"
        hint="Trims locally with FFmpeg.wasm — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files over 50 MB display a mobile warning; files
          above 200 MB are blocked to protect tab stability. Zero video bytes are uploaded.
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
              <p className="text-xs text-slate-500">
                Size: {formatBytes(sourceFile.size)}
                {videoDuration !== null &&
                  ` · Duration: ${formatSecondsToTimestamp(videoDuration)}`}
              </p>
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

          {sourceUrl && (
            <div className="space-y-2">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
                <video
                  ref={videoRef}
                  src={sourceUrl}
                  controls
                  onLoadedMetadata={handleMetadataLoaded}
                  className="mx-auto max-h-64 w-full rounded-lg"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleCapturePlayhead('start')}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600"
                >
                  Use Current Time as Start
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleCapturePlayhead('end')}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600"
                >
                  Use Current Time as End
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="trim-start" className="block text-xs font-semibold text-slate-700">
                Start Time (HH:MM:SS or seconds)
              </label>
              <input
                id="trim-start"
                type="text"
                value={startInput}
                disabled={isProcessing}
                onChange={(e) => setStartInput(e.target.value)}
                placeholder="00:00:00"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="trim-end" className="block text-xs font-semibold text-slate-700">
                End Time (HH:MM:SS or seconds)
              </label>
              <input
                id="trim-end"
                type="text"
                value={endInput}
                disabled={isProcessing}
                onChange={(e) => setEndInput(e.target.value)}
                placeholder="00:00:10"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setAccurate(false)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                !accurate
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Fast Stream Copy (-c copy)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Near-instant, 100% lossless quality (snaps to nearest keyframe)
              </p>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setAccurate(true)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                accurate
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Accurate Re-encode (H.264)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Frame-exact start/end boundaries, re-encoded to MP4 locally
              </p>
            </button>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleTrim}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Trimming...' : 'Trim Video'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
            <video src={output.previewUrl} controls className="mx-auto max-h-72 w-full rounded-lg" />
          </div>

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={`Trimmed ${output.clipDurationSec}s clip using ${
              output.accurate ? 'frame-accurate H.264 re-encode' : 'fast lossless stream copy'
            }.`}
            buttonText="Download Trimmed Video"
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default TrimVideo;
