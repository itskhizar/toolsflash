import React, { useEffect, useRef, useState } from 'react';
import { LayoutGrid, ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes } from '@/lib/download';
import {
  COLLAGE_PRESETS,
  exportCollageImage,
  renderCollageToCanvas,
  type CollageLayoutId,
  type CollageOutputFormat,
} from './logic';

interface CollagePhoto {
  id: string;
  file: File;
  thumbUrl: string;
  loaded: LoadedImage;
}

export const PhotoCollage: React.FC = () => {
  const [photos, setPhotos] = useState<CollagePhoto[]>([]);
  const [layout, setLayout] = useState<CollageLayoutId>('2x2-grid');
  const [outputWidth, setOutputWidth] = useState<number>(1600);
  const [gap, setGap] = useState<number>(18);
  const [borderRadius, setBorderRadius] = useState<number>(12);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [format, setFormat] = useState<CollageOutputFormat>('image/jpeg');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activePreset = COLLAGE_PRESETS.find((p) => p.id === layout) ?? COLLAGE_PRESETS[0];
  const outputHeight = Math.max(200, Math.round(outputWidth / activePreset.defaultAspect));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || photos.length === 0) return;

    const previewScale = Math.min(1, 640 / outputWidth, 420 / outputHeight);
    const pw = Math.max(100, Math.round(outputWidth * previewScale));
    const ph = Math.max(100, Math.round(outputHeight * previewScale));

    renderCollageToCanvas(
      photos.map((p) => p.loaded),
      canvas,
      {
        layout,
        canvasW: pw,
        canvasH: ph,
        gap: Math.round(gap * previewScale),
        borderRadius: Math.round(borderRadius * previewScale),
        bgColor,
      }
    );
  }, [photos, layout, outputWidth, outputHeight, gap, borderRadius, bgColor]);

  const handleFiles = async (incoming: File[]) => {
    setError(null);
    setResult(null);
    const remainingSlots = Math.max(0, 6 - photos.length);
    const toAdd = incoming.slice(0, remainingSlots);
    if (toAdd.length === 0) {
      setError('Maximum 6 photos allowed in a single collage. Remove one to add another.');
      return;
    }

    try {
      const added: CollagePhoto[] = [];
      for (const f of toAdd) {
        const loaded = await loadImageFromFile(f);
        added.push({
          id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file: f,
          thumbUrl: URL.createObjectURL(f),
          loaded,
        });
      }
      const nextCount = photos.length + added.length;
      setPhotos((prev) => [...prev, ...added]);
      // Smart default layout selection on initial upload
      if (photos.length === 0) {
        if (nextCount === 2) setLayout('2-side-by-side');
        else if (nextCount === 3) setLayout('1-left-2-right');
        else if (nextCount === 4) setLayout('2x2-grid');
        else if (nextCount >= 5) setLayout('3x2-grid');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load one of the selected photos.');
    }
  };

  const movePhoto = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
    setResult(null);
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) {
        found.loaded.revoke();
        URL.revokeObjectURL(found.thumbUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
    setResult(null);
  };

  const resetAll = () => {
    photos.forEach((p) => {
      p.loaded.revoke();
      URL.revokeObjectURL(p.thumbUrl);
    });
    setPhotos([]);
    setResult(null);
    setError(null);
  };

  const handleExport = async () => {
    if (photos.length < 2) {
      setError('Upload at least 2 photos to create a collage.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const blob = await exportCollageImage(
        photos.map((p) => p.file),
        {
          layout,
          canvasW: outputWidth,
          canvasH: outputHeight,
          gap,
          borderRadius,
          bgColor,
        },
        format,
        0.92
      );
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const filename = `toolsflash-collage-${layout}.${ext}`;
      setResult({ blob, filename });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Collage export failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        onFiles={handleFiles}
        title="Drop 2 to 6 photos to build a collage"
        subtitle="Pick a grid layout, customize gap spacing & rounded corners, and download"
      />

      {photos.length > 0 && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">
              {photos.length} / 6 photos loaded
            </span>
            <span className="font-mono">
              Canvas: {outputWidth} &times; {outputHeight} px
            </span>
          </div>

          {/* Layout selector */}
          <div className="flex flex-wrap gap-2">
            {COLLAGE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setLayout(preset.id);
                  setResult(null);
                }}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  layout === preset.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Live Collage Preview */}
          <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-200/50 p-4">
            <canvas ref={canvasRef} className="max-w-full rounded-lg shadow-sm" />
          </div>

          {/* Thumbnail reorder strip */}
          <div className="flex flex-wrap gap-2">
            {photos.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5"
              >
                <span className="px-1 font-mono text-[11px] font-bold text-slate-400">
                  {idx + 1}
                </span>
                <img
                  src={p.thumbUrl}
                  alt={p.file.name}
                  className="h-10 w-10 rounded object-cover"
                />
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => movePhoto(idx, -1)}
                  aria-label="Move photo earlier"
                  className="cursor-pointer rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === photos.length - 1}
                  onClick={() => movePhoto(idx, 1)}
                  aria-label="Move photo later"
                  className="cursor-pointer rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removePhoto(p.id)}
                  aria-label="Remove photo"
                  className="cursor-pointer rounded p-1 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Styling Controls */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Output Width</span>
                <span className="font-mono">{outputWidth} px</span>
              </div>
              <input
                type="range"
                min={800}
                max={2400}
                step={100}
                value={outputWidth}
                onChange={(e) => {
                  setOutputWidth(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Gap Spacing</span>
                <span className="font-mono">{gap} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={64}
                step={2}
                value={gap}
                onChange={(e) => {
                  setGap(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Corner Radius</span>
                <span className="font-mono">{borderRadius} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={64}
                step={2}
                value={borderRadius}
                onChange={(e) => {
                  setBorderRadius(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-2.5 w-full accent-blue-600"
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

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value as CollageOutputFormat);
                setResult(null);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="image/jpeg">JPG (Compact Photo)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>

            <button
              type="button"
              disabled={processing || photos.length < 2}
              onClick={handleExport}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <LayoutGrid className="h-4 w-4" />
              {processing ? 'Rendering Collage...' : 'Render Collage'}
            </button>

            <button
              type="button"
              onClick={resetAll}
              className="ml-auto cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Clear All
            </button>
          </div>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Collage rendered at ${outputWidth} × ${outputHeight} px (${formatBytes(result.blob.size)}).`}
          buttonText="Download Collage"
          onDownload={() => downloadBlob(result.blob, result.filename)}
          onReset={resetAll}
        />
      )}
    </div>
  );
};

export default PhotoCollage;
