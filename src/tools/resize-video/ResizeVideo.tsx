import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, Maximize2 } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import {
  buildResizeVideoArgs,
  MAX_VIDEO_WIDTH,
  MIN_VIDEO_WIDTH,
  normalizeEvenWidth,
  VIDEO_WIDTH_PRESETS,
} from './logic';

interface ResizedOutput {
  blob: Blob;
  filename: string;
  previewUrl: string;
  appliedWidth: number;
}

export const ResizeVideo: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [targetWidth, setTargetWidth] = useState<number>(1280);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<ResizedOutput | null>(null);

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

  const handleResize = async () => {
    if (!sourceFile) return;
    setError(null);

    let evenWidth: number;
    try {
      evenWidth = normalizeEvenWidth(targetWidth);
      setTargetWidth(evenWidth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enter a valid target width.');
      return;
    }

    setIsProcessing(true);
    setProgress(5);
    setProgressStage('Initializing FFmpeg WebAssembly...');

    const inputExt = getExtensionFromName(sourceFile.name, 'mp4');

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt,
        outputExt: 'mp4',
        outputMime: 'video/mp4',
        args: (inPath, outPath) => buildResizeVideoArgs(inPath, outPath, evenWidth),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'video')}-${evenWidth}w.mp4`;
      setOutput({
        blob: result.blob,
        filename,
        previewUrl: URL.createObjectURL(result.blob),
        appliedWidth: evenWidth,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resize video file.');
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
        label="Drop an MP4, MOV, WebM, or MKV video to resize"
        hint="Scales locally with FFmpeg.wasm — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files over 50 MB display a mobile warning; files
          above 200 MB are blocked to prevent tab crashes. Your video stays 100% on your device.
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
              <p className="text-xs text-slate-500">Original size: {formatBytes(sourceFile.size)}</p>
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

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Resolution Presets</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {VIDEO_WIDTH_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setTargetWidth(preset.width)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    targetWidth === preset.width
                      ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{preset.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{preset.hint}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label htmlFor="resize-video-width" className="block text-xs font-semibold text-slate-700">
                Custom Target Width (px, even integer between {MIN_VIDEO_WIDTH} and {MAX_VIDEO_WIDTH})
              </label>
              <input
                id="resize-video-width"
                type="number"
                min={MIN_VIDEO_WIDTH}
                max={MAX_VIDEO_WIDTH}
                step={2}
                value={targetWidth}
                disabled={isProcessing}
                onChange={(e) => setTargetWidth(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Height scales proportionally (<code>scale=W:-2</code>) to preserve aspect ratio and
                H.264 compatibility.
              </p>
            </div>

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleResize}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Resizing...' : `Resize to ${targetWidth}px Wide`}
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
            summary={`Scaled to ${output.appliedWidth}px width with proportional even height (${formatBytes(output.blob.size)}).`}
            buttonText="Download Resized MP4"
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default ResizeVideo;
