import React, { useEffect, useState } from 'react';
import { AlertTriangle, Film, Info } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import {
  buildVideoConvertArgs,
  getVideoFormatMeta,
  VIDEO_OUTPUT_FORMATS,
  VIDEO_QUALITY_PRESETS,
  type VideoConvertQuality,
  type VideoOutputFormat,
} from './logic';

interface ConvertedOutput {
  blob: Blob;
  filename: string;
  previewUrl: string | null;
  format: VideoOutputFormat;
}

export const VideoConverter: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [format, setFormat] = useState<VideoOutputFormat>('mp4');
  const [quality, setQuality] = useState<VideoConvertQuality>('balanced');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<ConvertedOutput | null>(null);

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

  const handleConvert = async () => {
    if (!sourceFile) return;
    setError(null);
    setIsProcessing(true);
    setProgress(5);
    setProgressStage('Initializing FFmpeg WebAssembly...');

    const meta = getVideoFormatMeta(format);
    const inputExt = getExtensionFromName(sourceFile.name, 'mp4');

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt,
        outputExt: meta.extension,
        outputMime: meta.mimeType,
        args: (inPath, outPath) => buildVideoConvertArgs(inPath, outPath, format, quality),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'video')}-converted.${meta.extension}`;
      const canPreview = format === 'mp4' || format === 'webm';
      setOutput({
        blob: result.blob,
        filename,
        previewUrl: canPreview ? URL.createObjectURL(result.blob) : null,
        format,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert video file.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="video/*,.mp4,.mov,.avi,.mkv,.webm"
        multiple={false}
        disabled={isProcessing}
        label="Drop a MOV, AVI, MKV, WebM, or MP4 video here"
        hint="Converts locally with FFmpeg.wasm — up to 200 MB (50 MB recommended on mobile)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files over 50 MB show a mobile warning; files above
          200 MB are blocked to keep your tab responsive. Your video never leaves your device.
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
                Source size: {formatBytes(sourceFile.size)} &middot; Detected extension: .
                {getExtensionFromName(sourceFile.name, 'mp4')}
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

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Output Format</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {VIDEO_OUTPUT_FORMATS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    setFormat(item.value);
                    setOutput(null);
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    format === item.value
                      ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{item.label}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                      {item.codecs}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{item.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Encoding Quality</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {VIDEO_QUALITY_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setQuality(preset.value)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    quality === preset.value
                      ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">{preset.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{preset.detail}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConvert}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Converting...' : `Convert to ${format.toUpperCase()}`}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          {output.previewUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
              <video
                src={output.previewUrl}
                controls
                className="mx-auto max-h-72 w-full rounded-lg"
              />
            </div>
          )}

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={`Converted to ${output.format.toUpperCase()} locally (${formatBytes(sourceFile?.size ?? 0)} → ${formatBytes(output.blob.size)}).`}
            buttonText={`Download ${output.format.toUpperCase()}`}
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default VideoConverter;
