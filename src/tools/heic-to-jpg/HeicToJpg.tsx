import React, { useState } from 'react';
import { Download, Archive, RefreshCw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes } from '@/lib/download';
import { convertHeicFileInBrowser, type HeicConvertedItem } from './logic';

export const HeicToJpg: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [quality, setQuality] = useState<number>(0.92);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<HeicConvertedItem[]>([]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setResults([]);

    try {
      const converted: HeicConvertedItem[] = [];
      for (let i = 0; i < files.length; i++) {
        setProgress(Math.round((i / files.length) * 90));
        setStatus(`Converting ${files[i].name} (${i + 1}/${files.length})...`);
        converted.push(await convertHeicFileInBrowser(files[i], format, quality));
      }
      setProgress(100);
      setStatus('Done!');
      setResults(converted);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not decode this file. Make sure it is a valid .HEIC or .HEIF image.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const r of results) zip.file(r.filename, r.blob);
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'toolsflash-heic-converted.zip');
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept=".heic,.heif,image/heic,image/heif"
        multiple
        onFiles={(incoming) => {
          setFiles(incoming);
          setResults([]);
          setError(null);
        }}
        title="Drop iPhone .HEIC or .HEIF photos here"
        subtitle="Batch convert Apple photos to JPG or PNG — 100% browser-side"
      />

      {files.length > 0 && (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Output Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png')}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="image/jpeg">JPG (Recommended)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Quality</span>
              <span className="font-mono">{Math.round(quality * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1}
              step={0.02}
              disabled={format === 'image/png'}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-3 w-full accent-blue-600 disabled:opacity-40"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={processing}
              onClick={handleConvert}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
              {processing ? 'Converting...' : `Convert ${files.length} File(s)`}
            </button>
          </div>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label={status} />}
      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              Converted {results.length} HEIC photo(s)!
            </p>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Archive className="h-4 w-4" />
                Download All (ZIP)
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {results.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <img
                  src={r.previewUrl}
                  alt={r.filename}
                  className="h-16 w-16 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">{r.filename}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {formatBytes(r.originalSize)} &rarr; {formatBytes(r.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(r.blob, r.filename)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeicToJpg;
