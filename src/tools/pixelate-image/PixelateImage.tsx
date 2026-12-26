import React, { useEffect, useRef, useState } from 'react';
import { Grid2X2 } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  exportPixelatedImage,
  percentRegionToPixels,
  pixelateRgbaRegion,
  type PixelateOutputFormat,
} from './logic';

export const PixelateImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [fullImage, setFullImage] = useState<boolean>(false);
  const [regionPct, setRegionPct] = useState({ x: 25, y: 25, w: 50, h: 40 });
  const [blockSize, setBlockSize] = useState<number>(18);
  const [format, setFormat] = useState<PixelateOutputFormat>('image/png');
  const [quality, setQuality] = useState<number>(0.92);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      loaded?.revoke();
    };
  }, [loaded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;

    const scale = Math.min(1, 640 / loaded.width, 400 / loaded.height);
    const drawW = Math.max(1, Math.round(loaded.width * scale));
    const drawH = Math.max(1, Math.round(loaded.height * scale));

    canvas.width = drawW;
    canvas.height = drawH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, drawW, drawH);
    ctx.drawImage(loaded.img, 0, 0, drawW, drawH);

    const imgData = ctx.getImageData(0, 0, drawW, drawH);
    const region = percentRegionToPixels(drawW, drawH, fullImage, regionPct);
    const scaledBlock = Math.max(2, Math.round(blockSize * scale));
    const pixelated = pixelateRgbaRegion(imgData.data, drawW, drawH, region, scaledBlock);
    imgData.data.set(pixelated);
    ctx.putImageData(imgData, 0, 0);

    // Visual bounding box overlay when in Custom Privacy Region mode
    if (!fullImage) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(region.x + 1, region.y + 1, Math.max(1, region.width - 2), Math.max(1, region.height - 2));
      ctx.setLineDash([]);
    }
  }, [loaded, fullImage, regionPct, blockSize]);

  const handleFiles = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    setResult(null);
    try {
      const nextLoaded = await loadImageFromFile(f);
      setFile(f);
      setLoaded(nextLoaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image.');
    }
  };

  const handleExport = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const out = await exportPixelatedImage(file, {
        fullImage,
        pct: regionPct,
        blockSize,
        format,
        quality,
      });
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${sanitizeFilename(file.name, 'image')}-pixelated.${ext}`;
      setResult({ blob: out.blob, filename });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pixelation export failed.');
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
        title="Drop an image to pixelate or censor a region"
        subtitle="Pixelate the whole picture or frame a specific privacy box locally"
      />

      {file && loaded && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              {loaded.width} &times; {loaded.height} px ({formatBytes(file.size)})
            </span>
          </div>

          {/* Mode Toggle */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setFullImage(false);
                setResult(null);
              }}
              className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                !fullImage
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Custom Privacy Region
            </button>
            <button
              type="button"
              onClick={() => {
                setFullImage(true);
                setResult(null);
              }}
              className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                fullImage
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Full Image Mosaic
            </button>
          </div>

          {/* Live Preview */}
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3">
            <canvas ref={canvasRef} className="max-w-full rounded-lg shadow-xs" />
            {!fullImage && (
              <p className="mt-2 text-[11px] text-slate-500">
                Red dashed guide indicates the pixelated privacy region (guide is not included in the exported file).
              </p>
            )}
          </div>

          {/* Block Size Slider */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Pixel Block Size</span>
              <span className="font-mono">{blockSize} px</span>
            </div>
            <input
              type="range"
              min={4}
              max={48}
              step={2}
              value={blockSize}
              onChange={(e) => {
                setBlockSize(Number(e.target.value));
                setResult(null);
              }}
              className="mt-2 w-full accent-blue-600"
            />
          </div>

          {/* Region Position/Size Sliders */}
          {!fullImage && (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Region X</span>
                  <span className="font-mono">{regionPct.x}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={1}
                  value={regionPct.x}
                  onChange={(e) => {
                    const x = Number(e.target.value);
                    setRegionPct((prev) => ({ ...prev, x, w: Math.min(prev.w, 100 - x) }));
                    setResult(null);
                  }}
                  className="mt-2 w-full accent-rose-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Region Y</span>
                  <span className="font-mono">{regionPct.y}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={1}
                  value={regionPct.y}
                  onChange={(e) => {
                    const y = Number(e.target.value);
                    setRegionPct((prev) => ({ ...prev, y, h: Math.min(prev.h, 100 - y) }));
                    setResult(null);
                  }}
                  className="mt-2 w-full accent-rose-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Region Width</span>
                  <span className="font-mono">{regionPct.w}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100 - regionPct.x}
                  step={1}
                  value={regionPct.w}
                  onChange={(e) => {
                    setRegionPct((prev) => ({ ...prev, w: Number(e.target.value) }));
                    setResult(null);
                  }}
                  className="mt-2 w-full accent-rose-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Region Height</span>
                  <span className="font-mono">{regionPct.h}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100 - regionPct.y}
                  step={1}
                  value={regionPct.h}
                  onChange={(e) => {
                    setRegionPct((prev) => ({ ...prev, h: Number(e.target.value) }));
                    setResult(null);
                  }}
                  className="mt-2 w-full accent-rose-600"
                />
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as PixelateOutputFormat);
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

          <button
            type="button"
            disabled={processing}
            onClick={handleExport}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Grid2X2 className="h-4 w-4" />
            {processing ? 'Pixelating...' : 'Apply Pixelation & Prepare Download'}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Pixelated image ready (${formatBytes(result.blob.size)}).`}
          buttonText="Download Pixelated Image"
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

export default PixelateImage;
