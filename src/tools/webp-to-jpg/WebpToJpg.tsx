import React, { useEffect, useState } from 'react';
import { RefreshCw, Download, Archive } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { downloadBlob, formatBytes } from '@/lib/download';
import { convertWebpFile, type WebpConvertedItem, type WebpTargetFormat } from './logic';

export const WebpToJpg: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<WebpTargetFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(0.9);
  const [matteColor, setMatteColor] = useState<string>('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<WebpConvertedItem[]>([]);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    };
  }, [results]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setProgress(0);
    setError(null);
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setResults([]);
    try {
      const converted: WebpConvertedItem[] = [];
      for (let i = 0; i < files.length; i++) {
        converted.push(await convertWebpFile(files[i], format, quality, matteColor));
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setResults(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'WebP conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleZipAll = async () => {
    if (results.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of results) {
      zip.file(item.filename, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'toolsflash-webp-converted.zip');
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/webp,.webp"
        multiple
        onFiles={(incoming) => {
          setFiles(incoming);
          setResults([]);
          setError(null);
        }}
        title="Drop WebP images here to convert to JPG or PNG"
        subtitle="Batch convert .webp photos locally with quality & matte color controls"
      />

      {files.length > 0 && (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Output Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as WebpTargetFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="image/jpeg">JPG (Universal)</option>
              <option value="image/png">PNG (Lossless + Transparency)</option>
            </select>
          </div>

          {format === 'image/jpeg' ? (
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>JPG Quality</span>
                <span className="font-mono">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600"
              />
            </div>
          ) : (
            <div className="flex items-center text-xs text-slate-500">
              PNG exports losslessly and keeps WebP alpha transparency intact.
            </div>
          )}

          <div className="flex items-end">
            <button
              type="button"
              disabled={processing}
              onClick={handleConvert}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
              {processing ? 'Converting...' : `Convert ${files.length} WebP File(s)`}
            </button>
          </div>

          {format === 'image/jpeg' && (
            <div className="flex items-center gap-2 sm:col-span-3">
              <label className="text-xs font-semibold text-slate-700">
                Transparency Matte Fill:
              </label>
              <input
                type="color"
                value={matteColor}
                onChange={(e) => setMatteColor(e.target.value)}
                className="h-7 w-10 cursor-pointer rounded border border-slate-300"
              />
              <span className="font-mono text-xs text-slate-500">{matteColor}</span>
            </div>
          )}
        </div>
      )}

      {processing && <ProgressBar progress={progress} label="Converting WebP images..." />}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              Converted {results.length} WebP image(s) successfully.
            </p>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleZipAll}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Archive className="h-4 w-4" />
                Download All (ZIP)
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <img
                  src={item.previewUrl}
                  alt={item.filename}
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">{item.filename}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {formatBytes(item.originalSize)} &rarr; {formatBytes(item.blob.size)} (
                    {item.deltaPercent <= 0 ? `${item.deltaPercent}%` : `+${item.deltaPercent}%`})
                  </p>
                  <p className="font-mono text-[10px] text-slate-400">
                    {item.width} &times; {item.height} px
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(item.blob, item.filename)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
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

export default WebpToJpg;
