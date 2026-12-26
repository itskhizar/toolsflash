import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, Minimize2 } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import {
  buildCompressVideoArgs,
  calculateVideoSavings,
  COMPRESS_VIDEO_PRESETS,
  MAX_HEIGHT_OPTIONS,
  type CompressVideoPreset,
  type MaxVideoHeight,
} from './logic';

interface CompressedVideoOutput {
  blob: Blob;
  filename: string;
  previewUrl: string;
  originalBytes: number;
  savedBytes: number;
  savedPercent: number;
}

export const CompressVideo: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [preset, setPreset] = useState<CompressVideoPreset>('balanced');
  const [maxHeight, setMaxHeight] = useState<MaxVideoHeight>('keep');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<CompressedVideoOutput | null>(null);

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

  const handleCompress = async () => {
    if (!sourceFile) return;
    setError(null);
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
        args: (inPath, outPath) => buildCompressVideoArgs(inPath, outPath, preset, maxHeight),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
      const savings = calculateVideoSavings(sourceFile.size, result.blob.size);
      const filename = `${sanitizeFilename(sourceFile.name, 'video')}-compressed.mp4`;
      setOutput({
        blob: result.blob,
        filename,
        previewUrl: URL.createObjectURL(result.blob),
        originalBytes: sourceFile.size,
        savedBytes: savings.savedBytes,
        savedPercent: savings.savedPercent,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress video file.');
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
        label="Drop an MP4, MOV, WebM, or MKV video to compress"
        hint="Compresses locally with FFmpeg.wasm — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files above 50 MB display a mobile speed warning;
          files above 200 MB are blocked to protect tab memory. Zero video bytes leave your device.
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
            <p className="mb-2 text-xs font-semibold text-slate-700">Compression Strength</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {COMPRESS_VIDEO_PRESETS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setPreset(item.value)}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    preset === item.value
                      ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{item.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label htmlFor="compress-max-height" className="block text-xs font-semibold text-slate-700">
                Maximum Resolution (optional downscale)
              </label>
              <select
                id="compress-max-height"
                value={maxHeight}
                disabled={isProcessing}
                onChange={(e) => setMaxHeight(e.target.value as MaxVideoHeight)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {MAX_HEIGHT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleCompress}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Compressing...' : 'Compress Video'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Original Size</p>
              <p className="mt-0.5 font-mono text-base font-bold text-slate-900">
                {formatBytes(output.originalBytes)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Compressed Size</p>
              <p className="mt-0.5 font-mono text-base font-bold text-emerald-700">
                {formatBytes(output.blob.size)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Size Savings</p>
              <p
                className={`mt-0.5 font-mono text-base font-bold ${
                  output.savedPercent > 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {output.savedPercent > 0
                  ? `-${output.savedPercent}% (${formatBytes(output.savedBytes)} saved)`
                  : 'Already tightly compressed'}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
            <video src={output.previewUrl} controls className="mx-auto max-h-72 w-full rounded-lg" />
          </div>

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={
              output.savedPercent > 0
                ? `Reduced video size by ${output.savedPercent}% (${formatBytes(output.originalBytes)} → ${formatBytes(output.blob.size)}).`
                : `Output is ${formatBytes(output.blob.size)}. Try Strong (CRF 33) or 720p/480p scaling for a smaller download.`
            }
            buttonText="Download Compressed MP4"
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default CompressVideo;
