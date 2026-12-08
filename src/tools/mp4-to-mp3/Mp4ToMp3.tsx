import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, Music } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import { buildMp4ToMp3Args, MP3_BITRATE_OPTIONS, type Mp3Bitrate } from './logic';

interface Mp3Output {
  blob: Blob;
  filename: string;
  audioUrl: string;
  bitrate: Mp3Bitrate;
}

export const Mp4ToMp3: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [bitrate, setBitrate] = useState<Mp3Bitrate>('192k');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<Mp3Output | null>(null);

  useEffect(() => {
    return () => {
      if (output?.audioUrl) URL.revokeObjectURL(output.audioUrl);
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

    if (output?.audioUrl) URL.revokeObjectURL(output.audioUrl);
    setOutput(null);
    setSourceFile(file);
    setSizeWarning(check.warning ?? null);
  };

  const handleReset = () => {
    if (output?.audioUrl) URL.revokeObjectURL(output.audioUrl);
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

    const inputExt = getExtensionFromName(sourceFile.name, 'mp4');

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt,
        outputExt: 'mp3',
        outputMime: 'audio/mpeg',
        args: (inPath, outPath) => buildMp4ToMp3Args(inPath, outPath, bitrate),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.audioUrl) URL.revokeObjectURL(output.audioUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'audio')}.mp3`;
      setOutput({
        blob: result.blob,
        filename,
        audioUrl: URL.createObjectURL(result.blob),
        bitrate,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to convert video to MP3. Ensure the source clip contains an audio track.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="video/mp4,video/quicktime,video/webm,video/x-matroska,.mp4,.mov,.mkv,.webm"
        multiple={false}
        disabled={isProcessing}
        label="Drop an MP4, MOV, MKV, or WebM video here"
        hint="Extracts MP3 locally in your browser — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Local memory cap:</strong> Files over 50 MB show a mobile warning and files over
          200 MB are blocked to avoid browser tab crashes. Audio extraction runs strictly on your device.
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
              <p className="text-xs text-slate-500">Video size: {formatBytes(sourceFile.size)}</p>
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
            <p className="mb-2 text-xs font-semibold text-slate-700">MP3 Audio Bitrate</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {MP3_BITRATE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setBitrate(opt.value)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    bitrate === opt.value
                      ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{opt.description}</p>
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
              <Music className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Extracting MP3...' : `Convert to MP3 (${bitrate})`}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-2 text-xs font-semibold text-slate-600">Preview Extracted Audio</p>
            <audio src={output.audioUrl} controls className="w-full" />
          </div>

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={`Extracted ${output.bitrate} MP3 audio (${formatBytes(output.blob.size)} from ${formatBytes(sourceFile?.size ?? 0)} video).`}
            buttonText="Download MP3"
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default Mp4ToMp3;
