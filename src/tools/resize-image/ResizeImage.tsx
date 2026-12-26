import React, { useState } from 'react';
import { Maximize2, Lock, Unlock } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { calculateProportionalDimension, resizeImageInBrowser } from './logic';

const PRESETS = [
  { label: 'Square Post (1080×1080)', w: 1080, h: 1080 },
  { label: 'HD Thumbnail (1280×720)', w: 1280, h: 720 },
  { label: 'Blog / OG (1200×630)', w: 1200, h: 630 },
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
];

export const ResizeImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(1200);
  const [height, setHeight] = useState<number>(800);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; previewUrl: string } | null>(
    null
  );

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setError('Could not read image dimensions.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
    if (f.type === 'image/png' || f.type === 'image/webp') {
      setFormat(f.type);
    } else {
      setFormat('image/jpeg');
    }
  };

  const handleWidthChange = (nextW: number) => {
    if (lockRatio && origDims) {
      const dims = calculateProportionalDimension(origDims.w, origDims.h, 'width', nextW);
      setWidth(dims.width);
      setHeight(dims.height);
    } else {
      setWidth(Math.max(1, nextW));
    }
    setResult(null);
  };

  const handleHeightChange = (nextH: number) => {
    if (lockRatio && origDims) {
      const dims = calculateProportionalDimension(origDims.w, origDims.h, 'height', nextH);
      setWidth(dims.width);
      setHeight(dims.height);
    } else {
      setHeight(Math.max(1, nextH));
    }
    setResult(null);
  };

  const applyScalePercent = (pct: number) => {
    if (!origDims) return;
    setWidth(Math.max(1, Math.round((origDims.w * pct) / 100)));
    setHeight(Math.max(1, Math.round((origDims.h * pct) / 100)));
    setResult(null);
  };

  const handleResize = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const blob = await resizeImageInBrowser(file, width, height, format, 0.9);
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${sanitizeFilename(file.name, 'image')}-${width}x${height}.${ext}`;
      if (result) URL.revokeObjectURL(result.previewUrl);
      setResult({ blob, filename, previewUrl: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resize failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        onFiles={handleFile}
        title="Drop an image here to resize"
        subtitle="JPG, PNG, or WebP — exact pixels, percentage, or social presets"
      />

      {file && origDims && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              Original: {origDims.w} &times; {origDims.h} px ({formatBytes(file.size)})
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Width (px)</label>
              <input
                type="number"
                min={1}
                max={10000}
                value={width}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Height (px)</label>
              <input
                type="number"
                min={1}
                max={10000}
                value={height}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png' | 'image/webp')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>

          {/* Quick percentage + Aspect lock */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLockRatio((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                lockRatio
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              {lockRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              {lockRatio ? 'Aspect Locked' : 'Free Resize'}
            </button>

            {[25, 50, 75].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => applyScalePercent(pct)}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {pct}%
              </button>
            ))}
          </div>

          {/* Social Presets */}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setLockRatio(false);
                  setWidth(p.w);
                  setHeight(p.h);
                  setResult(null);
                }}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600"
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleResize}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Maximize2 className="h-4 w-4" />
            {processing ? 'Resizing...' : `Resize to ${width} × ${height}`}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <div className="space-y-4">
          <DownloadButton
            filename={result.filename}
            sizeBytes={result.blob.size}
            summary={`Resized to ${width} × ${height} px (${formatBytes(result.blob.size)}).`}
            buttonText="Download Resized Image"
            onDownload={() => downloadBlob(result.blob, result.filename)}
            onReset={() => {
              setFile(null);
              setOrigDims(null);
              setResult(null);
            }}
          />
          <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
            <img
              src={result.previewUrl}
              alt="Resized preview"
              className="max-h-64 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResizeImage;
