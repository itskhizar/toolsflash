import React, { useState } from 'react';
import { RefreshCw, Download, Archive } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes } from '@/lib/download';
import {
  convertImageFile,
  type ConvertedImageItem,
  type TargetImageFormat,
} from './logic';

export const ImageConverter: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<TargetImageFormat>('image/webp');
  const [quality, setQuality] = useState<number>(0.9);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ConvertedImageItem[]>([]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setResults([]);
    try {
      const converted: ConvertedImageItem[] = [];
      for (const f of files) {
        converted.push(await convertImageFile(f, format, quality, bgColor));
      }
      setResults(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleZipAll = async () => {
    if (results.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const r of results) {
      zip.file(r.filename, r.blob);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'toolsflash-converted-images.zip');
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,.png,.jpg,.jpeg,.webp,.bmp"
        multiple
        onFiles={(incoming) => {
          setFiles(incoming);
          setResults([]);
          setError(null);
        }}
        title="Drop images here to convert format"
        subtitle="Batch convert PNG, JPG, WebP, GIF, or BMP locally in your browser"
      />

      {files.length > 0 && (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Convert To</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as TargetImageFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="image/webp">WebP (Modern &amp; Smallest)</option>
              <option value="image/jpeg">JPG (Universal)</option>
              <option value="image/png">PNG (Lossless + Transparency)</option>
            </select>
          </div>

          {format !== 'image/png' ? (
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Quality</span>
                <span className="font-mono">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600"
              />
            </div>
          ) : (
            <div className="flex items-center text-xs text-slate-500">
              PNG is lossless and preserves transparency automatically.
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
              {processing ? 'Converting...' : `Convert ${files.length} Image(s)`}
            </button>
          </div>

          {format === 'image/jpeg' && (
            <div className="flex items-center gap-2 sm:col-span-3">
              <label className="text-xs font-semibold text-slate-700">
                Transparent Background Fill:
              </label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-7 w-10 cursor-pointer rounded border border-slate-300"
              />
              <span className="font-mono text-xs text-slate-500">{bgColor}</span>
            </div>
          )}
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              Converted {results.length} image(s) successfully!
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
                    {formatBytes(item.originalSize)} &rarr; {formatBytes(item.blob.size)} &middot;{' '}
                    {item.width}&times;{item.height}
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

export default ImageConverter;
