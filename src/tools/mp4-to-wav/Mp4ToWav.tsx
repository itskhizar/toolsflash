import React, { useEffect, useState } from 'react';
import { AlertTriangle, AudioLines, Info } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getExtensionFromName, runFfmpegJob, validateMediaFileSize } from '@/lib/ffmpeg-client';
import {
  buildMp4ToWavArgs,
  CHANNEL_OPTIONS,
  SAMPLE_RATE_OPTIONS,
  type AudioChannels,
  type Mp4ToWavFormat,
  type WavSampleRate,
} from './logic';

interface WavOutput {
  blob: Blob;
  filename: string;
  audioUrl: string;
  format: Mp4ToWavFormat;
  sampleRate: WavSampleRate;
  channels: AudioChannels;
}

export const Mp4ToWav: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);
  const [format, setFormat] = useState<Mp4ToWavFormat>('wav');
  const [sampleRate, setSampleRate] = useState<WavSampleRate>(44100);
  const [channels, setChannels] = useState<AudioChannels>(2);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('Preparing FFmpeg...');
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<WavOutput | null>(null);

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
    const outputExt = format === 'ogg' ? 'ogg' : 'wav';
    const outputMime = format === 'ogg' ? 'audio/ogg' : 'audio/wav';

    try {
      const result = await runFfmpegJob({
        inputFile: sourceFile,
        inputExt,
        outputExt,
        outputMime,
        args: (inPath, outPath) =>
          buildMp4ToWavArgs(inPath, outPath, format, sampleRate, channels),
        onProgress: (pct, stage) => {
          setProgress(pct);
          setProgressStage(stage);
        },
      });

      if (output?.audioUrl) URL.revokeObjectURL(output.audioUrl);
      const filename = `${sanitizeFilename(sourceFile.name, 'audio')}.${outputExt}`;
      setOutput({
        blob: result.blob,
        filename,
        audioUrl: URL.createObjectURL(result.blob),
        format,
        sampleRate,
        channels,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to export audio. Ensure the video file includes a readable audio stream.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="video/*,.mp4,.mov,.mkv,.webm"
        multiple={false}
        disabled={isProcessing}
        label="Drop an MP4, MOV, MKV, or WebM video here"
        hint="Exports 16-bit PCM WAV or OGG Vorbis locally — up to 200 MB (50 MB mobile warning)"
        onFilesSelected={handleFilesSelected}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          <strong>Browser memory limits:</strong> Files over 50 MB display a mobile warning; files
          above 200 MB are blocked to protect tab memory. All encoding stays 100% on your device.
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

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setFormat('wav')}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                format === 'wav'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Uncompressed WAV (.wav)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                16-bit PCM — lossless editing & transcription quality
              </p>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setFormat('ogg')}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                format === 'ogg'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">OGG Vorbis (.ogg)</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Compact open-source compressed audio (quality q5)
              </p>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">Sample Rate</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {SAMPLE_RATE_OPTIONS.map((sr) => (
                  <button
                    key={sr.value}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setSampleRate(sr.value)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      sampleRate === sr.value
                        ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-900">{sr.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{sr.detail}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">Channels</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {CHANNEL_OPTIONS.map((ch) => (
                  <button
                    key={ch.value}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setChannels(ch.value)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      channels === ch.value
                        ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-900">{ch.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{ch.detail}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConvert}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <AudioLines className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Exporting Audio...' : `Convert to ${format.toUpperCase()}`}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label={progressStage} />}

      {output && (
        <div className="mt-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-2 text-xs font-semibold text-slate-600">
              Exported Audio Preview ({output.format.toUpperCase()})
            </p>
            <audio src={output.audioUrl} controls className="w-full" />
          </div>

          <DownloadButton
            filename={output.filename}
            sizeBytes={output.blob.size}
            summary={`Exported ${output.format.toUpperCase()} at ${(output.sampleRate / 1000).toFixed(1)} kHz (${output.channels === 2 ? 'Stereo' : 'Mono'}).`}
            buttonText={`Download ${output.format.toUpperCase()}`}
            onDownload={() => downloadBlob(output.blob, output.filename)}
            onReset={handleReset}
          />
        </div>
      )}
    </div>
  );
};

export default Mp4ToWav;
