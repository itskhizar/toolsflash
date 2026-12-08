import React, { useEffect, useState } from 'react';
import { AlertTriangle, AudioLines, Info } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import {
  buildExtractAudioArgs,
  EXTRACT_AUDIO_FORMATS,
  EXTRACT_BITRATES,
  getExtractFormatMeta,
  type ExtractAudioBitrate,
  type ExtractAudioFormat,
} from './logic';

interface ExtractedAudioOutput {
  blob: Blob;
  filename: string;
  audioUrl: string;
  format: ExtractAudioFormat;
}

export const ExtractAudio: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [format, setFormat] = useState<ExtractAudioFormat>('mp3');
  const [bitrate, setBitrate] = useState<ExtractAudioBitrate>('192k');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<ExtractedAudioOutput | null>(null);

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

  const formatMeta = getExtractFormatMeta(format);

  const handleExtract = async () => {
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
        outputExt: formatMeta.extension,
        outputMime: formatMeta.mimeType,
        args: (inPath, outPath) => buildExtractAudioArgs(inPath, outPath, format, bitrate),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.audioUrl) URL.revokeObjectURL(output.audioUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'extracted-audio')}.${formatMeta.extension}`;
      setOutput({
        blob: result.blob,
        filename,
        audioUrl: URL.createObjectURL(result.blob),
        format,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to extract audio. Confirm the video contains an audio stream.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="video/*,.mp4,.mov,.mkv,.avi,.webm"
        multiple={false}
        disabled={isProcessing}
        label="Drop any video file to extract its audio track"
        hint="Outputs MP3, WAV, OGG, or M4A locally — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files over 50 MB show a mobile warning; files over
          200 MB are capped to protect browser RAM. Zero media bytes leave your device.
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
            <p className="mb-2 text-xs font-semibold text-slate-700">Output Audio Format</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {EXTRACT_AUDIO_FORMATS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setFormat(item.value)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    format === item.value
                      ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{item.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
                </button>
              ))}
            </div>
          </div>

          {formatMeta.lossy ? (
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">Audio Bitrate</p>
              <div className="flex flex-wrap gap-2">
                {EXTRACT_BITRATES.map((br) => (
                  <button
                    key={br}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setBitrate(br)}
                    className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                      bitrate === br
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400'
                    }`}
                  >
                    {br.replace('k', ' kbps')}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-600">
              WAV exports uncompressed <strong>16-bit PCM stereo at 44.1 kHz</strong> — no lossy
              bitrate compression is applied.
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleExtract}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <AudioLines className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Extracting Audio...' : `Extract ${format.toUpperCase()}`}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-2 text-xs font-semibold text-slate-600">
              Extracted Audio Preview ({output.format.toUpperCase()})
            </p>
            <audio src={output.audioUrl} controls className="w-full" />
          </div>

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={`Extracted ${output.format.toUpperCase()} audio locally (${formatBytes(output.blob.size)}).`}
            buttonText={`Download ${output.format.toUpperCase()}`}
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default ExtractAudio;
