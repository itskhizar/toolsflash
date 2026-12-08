import React, { useEffect, useRef, useState } from 'react';
import { Contrast, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  exportGrayscaleImage,
  renderGrayscaleOnCanvas,
  type GrayscaleOptions,
  type GrayscaleOutputFormat,
} from './logic';

const DEFAULT_OPTS: GrayscaleOptions = {
  intensity: 100,
  contrast: 0,
  brightness: 0,
  sepia: false,
};

export const GrayscaleImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [origPreviewUrl, setOrigPreviewUrl] = useState<string | null>(null);
  const [opts, setOpts] = useState<GrayscaleOptions>(DEFAULT_OPTS);
  const [format, setFormat] = useState<GrayscaleOutputFormat>('image/jpeg');
  const [quality, setQuality] = useState(0.92);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null);

  const filteredCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      loaded?.revoke();
    };
  }, [loaded]);

  useEffect(() => {
    return () => {
      if (origPreviewUrl) URL.revokeObjectURL(origPreviewUrl);
    };
  }, [origPreviewUrl]);

  useEffect(() => {
    const canvas = filteredCanvasRef.current;
    if (!canvas || !loaded) return;
    const scale = Math.min(1, 460 / loaded.width, 320 / loaded.height);
    const drawW = Math.max(1, Math.round(loaded.width * scale));
    const drawH = Math.max(1, Math.round(loaded.height * scale));
    renderGrayscaleOnCanvas(loaded.img, canvas, drawW, drawH, opts);
  }, [loaded, opts]);

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    setError(null);
    setResult(null);
    try {
      const nextLoaded = await loadImageFromFile(incoming);
      setFile(incoming);
      setLoaded(nextLoaded);
      setOrigPreviewUrl(URL.createObjectURL(incoming));
      setOpts(DEFAULT_OPTS);
      if (incoming.type === 'image/png' || incoming.type === 'image/webp' || incoming.type === 'image/jpeg') {
        setFormat(incoming.type);
      } else {
        setFormat('image/jpeg');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image.');
    }
  };

  const handleExport = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const out = await exportGrayscaleImage(file, opts, format, quality);
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const suffix = opts.sepia ? 'sepia' : 'grayscale';
      const filename = `${sanitizeFilename(file.name, 'image')}-${suffix}.${ext}`;
      setResult({ blob: out.blob, filename });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Grayscale export failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple={false}
        onFiles={handleFiles}
        title="Drop a photo to convert to grayscale"
        subtitle="Luminance-accurate black & white with contrast, brightness, and warm sepia tint"
      />

      {file && loaded && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              {loaded.width} &times; {loaded.height} px ({formatBytes(file.size)})
            </span>
          </div>

          {/* Side-by-side live preview */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                Original
              </p>
              <div className="flex min-h-44 items-center justify-center">
                {origPreviewUrl && (
                  <img
                    src={origPreviewUrl}
                    alt="Original color photo"
                    className="max-h-64 max-w-full rounded-lg object-contain"
                  />
                )}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="mb-2 text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                Filtered Preview
              </p>
              <div className="flex min-h-44 items-center justify-center">
                <canvas
                  ref={filteredCanvasRef}
                  className="max-h-64 max-w-full rounded-lg object-contain"
                />
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Grayscale Intensity</span>
                <span className="font-mono">{opts.intensity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={opts.intensity}
                onChange={(e) => {
                  setOpts((prev) => ({ ...prev, intensity: Number(e.target.value) }));
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Contrast</span>
                <span className="font-mono">
                  {opts.contrast > 0 ? `+${opts.contrast}` : opts.contrast}
                </span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                step={1}
                value={opts.contrast}
                onChange={(e) => {
                  setOpts((prev) => ({ ...prev, contrast: Number(e.target.value) }));
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Brightness</span>
                <span className="font-mono">
                  {opts.brightness > 0 ? `+${opts.brightness}` : opts.brightness}
                </span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                step={1}
                value={opts.brightness}
                onChange={(e) => {
                  setOpts((prev) => ({ ...prev, brightness: Number(e.target.value) }));
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={opts.sepia}
                onChange={(e) => {
                  setOpts((prev) => ({ ...prev, sepia: e.target.checked }));
                  setResult(null);
                }}
                className="h-4 w-4 rounded accent-amber-600"
              />
              Warm Sepia Tint
            </label>

            <button
              type="button"
              onClick={() => {
                setOpts(DEFAULT_OPTS);
                setResult(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Adjustments
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as GrayscaleOutputFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/webp">WebP</option>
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
                PNG saves full lossless monochrome tones and preserves alpha transparency.
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleExport}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Contrast className="h-4 w-4" />
            {processing ? 'Rendering...' : 'Generate Monochrome Image'}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Grayscale photo ready (${formatBytes(result.blob.size)}).`}
          buttonText="Download Image"
          onDownload={() => downloadBlob(result.blob, result.filename)}
          onReset={() => {
            setFile(null);
            setLoaded(null);
            setResult(null);
          }}
        />
      )}
    </div>
  );
};

export default GrayscaleImage;
