import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, VolumeX } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import { buildMuteVideoArgs } from './logic';

interface MutedOutput {
  blob: Blob;
  filename: string;
  previewUrl: string | null;
  removedBytes: number;
}

const MIME_BY_EXT: Record<string, string> = {
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
};

export const MuteVideo: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<MutedOutput | null>(null);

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

  const handleMute = async () => {
    if (!sourceFile) return;
    setError(null);
    setIsProcessing(true);
    setProgress(5);
    setProgressStage('Initializing FFmpeg WebAssembly...');

    const ext = getExtensionFromName(sourceFile.name, 'mp4');
    const outputMime = MIME_BY_EXT[ext] ?? 'video/mp4';

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt: ext,
        outputExt: ext,
        outputMime,
        args: (inPath, outPath) => buildMuteVideoArgs(inPath, outPath),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'video')}-muted.${ext}`;
      const canPreview = ext === 'mp4' || ext === 'webm';
      setOutput({
        blob: result.blob,
        filename,
        previewUrl: canPreview ? URL.createObjectURL(result.blob) : null,
        removedBytes: Math.max(0, sourceFile.size - result.blob.size),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mute video file.');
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
        label="Drop an MP4, MOV, WebM, or MKV video to mute"
        hint="Lossless stream copy (-c:v copy -an) — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files over 50 MB show a mobile warning; files over
          200 MB are blocked to keep tab memory safe. Zero video bytes leave your device.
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
        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{sourceFile.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Size: {formatBytes(sourceFile.size)} &middot; Mode: Lossless video stream copy (zero
              re-encoding)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleReset}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Change file
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleMute}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <VolumeX className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Removing Audio...' : 'Remove Audio Track'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          {output.previewUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
              <video src={output.previewUrl} controls className="mx-auto max-h-72 w-full rounded-lg" />
            </div>
          )}

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={
              output.removedBytes > 0
                ? `Audio stream removed losslessly — saved ${formatBytes(output.removedBytes)} with zero video quality loss.`
                : 'Audio stream removed losslessly with zero video re-encoding.'
            }
            buttonText="Download Muted Video"
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default MuteVideo;
