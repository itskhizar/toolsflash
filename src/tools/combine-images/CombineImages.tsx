import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Columns2, Rows2, Layers } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes } from '@/lib/download';
import {
  computeCombinedLayout,
  renderCombinedImages,
  type CombineAlignment,
  type CombineDirection,
  type CombineOutputFormat,
} from './logic';

interface QueuedImage {
  id: string;
  file: File;
  thumbUrl: string;
  width: number;
  height: number;
}

export const CombineImages: React.FC = () => {
  const [items, setItems] = useState<QueuedImage[]>([]);
  const [direction, setDirection] = useState<CombineDirection>('horizontal');
  const [alignment, setAlignment] = useState<CombineAlignment>('match');
  const [gap, setGap] = useState<number>(16);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [format, setFormat] = useState<CombineOutputFormat>('image/png');
  const [quality, setQuality] = useState<number>(0.92);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    previewUrl: string;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result]);

  const handleFiles = async (incoming: File[]) => {
    setError(null);
    setResult(null);
    try {
      const added: QueuedImage[] = [];
      for (const f of incoming) {
        const loaded = await loadImageFromFile(f);
        const width = loaded.width;
        const height = loaded.height;
        loaded.revoke();
        added.push({
          id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file: f,
          thumbUrl: URL.createObjectURL(f),
          width,
          height,
        });
      }
      setItems((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode one of the selected images.');
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
    setResult(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const found = prev.find((it) => it.id === id);
      if (found) URL.revokeObjectURL(found.thumbUrl);
      return prev.filter((it) => it.id !== id);
    });
    setResult(null);
  };

  const resetAll = () => {
    items.forEach((it) => URL.revokeObjectURL(it.thumbUrl));
    setItems([]);
    setResult(null);
    setError(null);
  };

  const handleCombine = async () => {
    if (items.length < 2) {
      setError('Please upload at least 2 images to combine.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const out = await renderCombinedImages(
        items.map((it) => it.file),
        { direction, gap, bgColor, alignment, format, quality }
      );
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const filename = `toolsflash-combined-${direction}.${ext}`;
      setResult({
        blob: out.blob,
        filename,
        previewUrl: URL.createObjectURL(out.blob),
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to combine images.');
    } finally {
      setProcessing(false);
    }
  };

  const previewLayout =
    items.length > 0
      ? computeCombinedLayout(
          items.map((it) => ({ width: it.width, height: it.height })),
          direction,
          gap,
          alignment === 'match',
          alignment === 'start' ? 'start' : 'center'
        )
      : null;

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple
        onFiles={handleFiles}
        title="Drop 2 or more images to stitch together"
        subtitle="Combine side by side or vertically — drop more anytime to append"
      />

      {items.length > 0 && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">
              {items.length} image(s) queued
            </span>
            {previewLayout && (
              <span className="font-mono">
                Estimated Output: {previewLayout.canvasWidth} &times; {previewLayout.canvasHeight} px
              </span>
            )}
          </div>

          {/* Reorderable list */}
          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5"
              >
                <span className="w-5 text-center font-mono text-xs font-bold text-slate-400">
                  {idx + 1}
                </span>
                <img
                  src={item.thumbUrl}
                  alt={item.file.name}
                  className="h-12 w-12 shrink-0 rounded-lg border border-slate-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900">{item.file.name}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {item.width} &times; {item.height} px &middot; {formatBytes(item.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move image up"
                    className="cursor-pointer rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move image down"
                    className="cursor-pointer rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove image"
                    className="cursor-pointer rounded-md border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Controls */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Direction</label>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDirection('horizontal');
                    setResult(null);
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold ${
                    direction === 'horizontal'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Horizontal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection('vertical');
                    setResult(null);
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold ${
                    direction === 'vertical'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <Rows2 className="h-3.5 w-3.5" />
                  Vertical
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Alignment</label>
              <select
                value={alignment}
                onChange={(e) => {
                  setAlignment(e.target.value as CombineAlignment);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="match">Match Dimension (Auto-Scale)</option>
                <option value="center">Center (Keep Original Size)</option>
                <option value="start">Start / Top-Left (Original Size)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Gap Spacing</span>
                <span className="font-mono">{gap} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={120}
                step={2}
                value={gap}
                onChange={(e) => {
                  setGap(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-3 w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Background Color</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    setResult(null);
                  }}
                  className="h-9 w-11 cursor-pointer rounded border border-slate-300"
                />
                <span className="font-mono text-xs text-slate-500">{bgColor}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as CombineOutputFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            {format !== 'image/png' && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Quality</span>
                  <span className="font-mono">{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1}
                  step={0.02}
                  value={quality}
                  onChange={(e) => {
                    setQuality(Number(e.target.value));
                    setResult(null);
                  }}
                  className="mt-3 w-full accent-blue-600"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={processing || items.length < 2}
              onClick={handleCombine}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Layers className="h-4 w-4" />
              {processing ? 'Combining...' : `Combine ${items.length} Images`}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Clear List
            </button>
          </div>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <div className="space-y-4">
          <DownloadButton
            filename={result.filename}
            sizeBytes={result.blob.size}
            summary={`Combined ${items.length} images into ${result.width} × ${result.height} px (${formatBytes(result.blob.size)}).`}
            buttonText="Download Combined Image"
            onDownload={() => downloadBlob(result.blob, result.filename)}
            onReset={resetAll}
          />
          <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
            <img
              src={result.previewUrl}
              alt="Combined stitched image preview"
              className="max-h-80 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CombineImages;
