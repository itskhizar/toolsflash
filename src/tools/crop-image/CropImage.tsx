import React, { useEffect, useRef, useState } from 'react';
import { Crop, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  ASPECT_PRESETS,
  clampCropRect,
  computeCenteredCrop,
  cropImageInBrowser,
  extForCropFormat,
  type CropOutputFormat,
  type CropRect,
} from './logic';

export const CropImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [presetId, setPresetId] = useState<string>('free');
  const [rect, setRect] = useState<CropRect>({ x: 0, y: 0, width: 100, height: 100 });
  const [format, setFormat] = useState<CropOutputFormat>('image/png');
  const [quality, setQuality] = useState<number>(0.92);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; previewUrl: string } | null>(
    null
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    startClientX: number;
    startClientY: number;
    startRect: CropRect;
    scale: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      loaded?.revoke();
    };
  }, [loaded]);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;

    const maxPreviewW = 680;
    const maxPreviewH = 420;
    const scale = Math.min(1, maxPreviewW / loaded.width, maxPreviewH / loaded.height);
    const drawW = Math.max(1, Math.round(loaded.width * scale));
    const drawH = Math.max(1, Math.round(loaded.height * scale));

    canvas.width = drawW;
    canvas.height = drawH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, drawW, drawH);
    ctx.drawImage(loaded.img, 0, 0, drawW, drawH);

    // Darken exterior region
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(0, 0, drawW, drawH);

    const sx = rect.x * scale;
    const sy = rect.y * scale;
    const sw = rect.width * scale;
    const sh = rect.height * scale;

    // Redraw crisp cropped interior
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();
    ctx.drawImage(loaded.img, 0, 0, drawW, drawH);
    ctx.restore();

    // Rule-of-thirds guides
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + sw / 3, sy);
    ctx.lineTo(sx + sw / 3, sy + sh);
    ctx.moveTo(sx + (2 * sw) / 3, sy);
    ctx.lineTo(sx + (2 * sw) / 3, sy + sh);
    ctx.moveTo(sx, sy + sh / 3);
    ctx.lineTo(sx + sw, sy + sh / 3);
    ctx.moveTo(sx, sy + (2 * sh) / 3);
    ctx.lineTo(sx + sw, sy + (2 * sh) / 3);
    ctx.stroke();

    // Highlighted crop border
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 1, sy + 1, Math.max(1, sw - 2), Math.max(1, sh - 2));

    // Corner handles
    const handleSize = 8;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 1.5;
    const corners: [number, number][] = [
      [sx, sy],
      [sx + sw - handleSize, sy],
      [sx, sy + sh - handleSize],
      [sx + sw - handleSize, sy + sh - handleSize],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx, cy, handleSize, handleSize);
      ctx.strokeRect(cx, cy, handleSize, handleSize);
    }
  }, [loaded, rect]);

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    setError(null);
    setResult(null);
    try {
      const nextLoaded = await loadImageFromFile(incoming);
      setFile(incoming);
      setLoaded(nextLoaded);
      setPresetId('free');
      setRect({ x: 0, y: 0, width: nextLoaded.width, height: nextLoaded.height });
      if (incoming.type === 'image/jpeg' || incoming.type === 'image/webp' || incoming.type === 'image/png') {
        setFormat(incoming.type);
      } else {
        setFormat('image/png');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const applyPreset = (id: string) => {
    setPresetId(id);
    setResult(null);
    if (!loaded) return;
    const preset = ASPECT_PRESETS.find((p) => p.id === id);
    const next = computeCenteredCrop(loaded.width, loaded.height, preset?.ratio ?? null);
    setRect(next);
  };

  const updateRectField = (field: keyof CropRect, rawVal: number) => {
    if (!loaded) return;
    const value = Number.isFinite(rawVal) ? rawVal : 0;
    const activePreset = ASPECT_PRESETS.find((p) => p.id === presetId);
    const ratio = activePreset?.ratio ?? null;

    let next: CropRect = { ...rect, [field]: value };
    if (ratio && (field === 'width' || field === 'height')) {
      if (field === 'width') {
        const w = Math.max(1, Math.min(loaded.width - next.x, Math.round(value)));
        const h = Math.max(1, Math.round(w / ratio));
        if (next.y + h <= loaded.height) {
          next = { ...next, width: w, height: h };
        } else {
          const maxH = loaded.height - next.y;
          next = { ...next, width: Math.max(1, Math.round(maxH * ratio)), height: maxH };
        }
      } else {
        const h = Math.max(1, Math.min(loaded.height - next.y, Math.round(value)));
        const w = Math.max(1, Math.round(h * ratio));
        if (next.x + w <= loaded.width) {
          next = { ...next, width: w, height: h };
        } else {
          const maxW = loaded.width - next.x;
          next = { ...next, width: maxW, height: Math.max(1, Math.round(maxW / ratio)) };
        }
      }
    }

    setRect(clampCropRect(next, loaded.width, loaded.height));
    setResult(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;
    const bounds = canvas.getBoundingClientRect();
    const scale = bounds.width / loaded.width;
    canvas.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startRect: { ...rect },
      scale,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current || !loaded) return;
    const { startClientX, startClientY, startRect, scale } = dragStateRef.current;
    if (scale <= 0) return;
    const dx = Math.round((e.clientX - startClientX) / scale);
    const dy = Math.round((e.clientY - startClientY) / scale);
    const maxX = Math.max(0, loaded.width - startRect.width);
    const maxY = Math.max(0, loaded.height - startRect.height);
    const nextX = Math.max(0, Math.min(maxX, startRect.x + dx));
    const nextY = Math.max(0, Math.min(maxY, startRect.y + dy));
    setRect({ ...startRect, x: nextX, y: nextY });
    setResult(null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      canvasRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  const handleCrop = async () => {
    if (!file || !loaded) return;
    setProcessing(true);
    setError(null);
    try {
      const safe = clampCropRect(rect, loaded.width, loaded.height);
      const blob = await cropImageInBrowser(file, safe, format, quality);
      const ext = extForCropFormat(format);
      const filename = `${sanitizeFilename(file.name, 'image')}-crop-${safe.width}x${safe.height}.${ext}`;
      setResult({ blob, filename, previewUrl: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cropping failed.');
    } finally {
      setProcessing(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setLoaded(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple={false}
        onFiles={handleFiles}
        title="Drop an image here to crop"
        subtitle="JPG, PNG, WebP, GIF, or BMP — aspect ratio presets and exact pixel crop"
      />

      {file && loaded && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              Source: {loaded.width} &times; {loaded.height} px ({formatBytes(file.size)})
            </span>
          </div>

          {/* Aspect ratio presets */}
          <div className="flex flex-wrap items-center gap-2">
            {ASPECT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  presetId === preset.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => applyPreset('free')}
              className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Box
            </button>
          </div>

          {/* Visual crop canvas */}
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-900/5 p-3">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="max-w-full cursor-move touch-none rounded-lg shadow-xs"
            />
            <p className="mt-2 text-[11px] text-slate-500">
              Drag on the preview to reposition the highlighted crop area, or adjust exact pixel numbers below.
            </p>
          </div>

          {/* Pixel controls */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">X Offset (px)</label>
              <input
                type="number"
                min={0}
                max={Math.max(0, loaded.width - 1)}
                value={rect.x}
                onChange={(e) => updateRectField('x', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Y Offset (px)</label>
              <input
                type="number"
                min={0}
                max={Math.max(0, loaded.height - 1)}
                value={rect.y}
                onChange={(e) => updateRectField('y', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Width (px)</label>
              <input
                type="number"
                min={1}
                max={loaded.width}
                value={rect.width}
                onChange={(e) => updateRectField('width', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Height (px)</label>
              <input
                type="number"
                min={1}
                max={loaded.height}
                value={rect.height}
                onChange={(e) => updateRectField('height', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          {/* Output format & quality */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as CropOutputFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/jpeg">JPG (Smaller Photos)</option>
                <option value="image/webp">WebP (Modern Web)</option>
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
                  step={0.02}
                  value={quality}
                  onChange={(e) => {
                    setQuality(Number(e.target.value));
                    setResult(null);
                  }}
                  className="mt-3 w-full accent-blue-600"
                />
              </div>
            ) : (
              <div className="flex items-end pb-2 text-xs text-slate-500">
                PNG saves exact pixels losslessly and preserves transparency.
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleCrop}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Crop className="h-4 w-4" />
            {processing ? 'Cropping...' : `Crop Image (${rect.width} × ${rect.height})`}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <div className="space-y-4">
          <DownloadButton
            filename={result.filename}
            sizeBytes={result.blob.size}
            summary={`Cropped to ${rect.width} × ${rect.height} px (${formatBytes(result.blob.size)}).`}
            buttonText="Download Cropped Image"
            onDownload={() => downloadBlob(result.blob, result.filename)}
            onReset={resetAll}
          />
          <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
            <img
              src={result.previewUrl}
              alt="Cropped image preview"
              className="max-h-64 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CropImage;
