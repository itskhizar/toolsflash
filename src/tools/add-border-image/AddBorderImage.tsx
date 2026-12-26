import React, { useEffect, useRef, useState } from 'react';
import { Square } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  computeFramedCanvasSize,
  exportFramedImage,
  renderFramedImageToCanvas,
  type BorderOutputFormat,
  type BorderStyle,
} from './logic';

const SWATCHES = ['#ffffff', '#faf8f5', '#0f172a', '#e2e8f0', '#fef3c7', '#dbeafe'];

export const AddBorderImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [style, setStyle] = useState<BorderStyle>('solid');
  const [borderPx, setBorderPx] = useState<number>(36);
  const [borderColor, setBorderColor] = useState<string>('#ffffff');
  const [cornerRadius, setCornerRadius] = useState<number>(32);
  const [format, setFormat] = useState<BorderOutputFormat>('image/png');
  const [quality, setQuality] = useState<number>(0.92);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    width: number;
    height: number;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      loaded?.revoke();
    };
  }, [loaded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;
    const fullLayout = computeFramedCanvasSize(loaded.width, loaded.height, borderPx, style);
    const scale = Math.min(1, 620 / fullLayout.canvasWidth, 400 / fullLayout.canvasHeight);
    renderFramedImageToCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      canvas,
      { style, borderPx, borderColor, cornerRadius },
      scale
    );
  }, [loaded, style, borderPx, borderColor, cornerRadius]);

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    setError(null);
    setResult(null);
    try {
      const nextLoaded = await loadImageFromFile(incoming);
      setFile(incoming);
      setLoaded(nextLoaded);
      const suggested = Math.max(12, Math.min(160, Math.round(Math.min(nextLoaded.width, nextLoaded.height) * 0.05)));
      setBorderPx(suggested);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image.');
    }
  };

  const handleExport = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const out = await exportFramedImage(
        file,
        { style, borderPx, borderColor, cornerRadius },
        format,
        quality
      );
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${sanitizeFilename(file.name, 'image')}-${style}-frame.${ext}`;
      setResult({ blob: out.blob, filename, width: out.width, height: out.height });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render border.');
    } finally {
      setProcessing(false);
    }
  };

  const finalSize = loaded
    ? computeFramedCanvasSize(loaded.width, loaded.height, borderPx, style)
    : null;

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple={false}
        onFiles={handleFiles}
        title="Drop a photo to add a border or frame"
        subtitle="Uniform solid border, classic Polaroid frame, or rounded frame"
      />

      {file && loaded && finalSize && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              Framed: {finalSize.canvasWidth} &times; {finalSize.canvasHeight} px
            </span>
          </div>

          {/* Style selector */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'solid', label: 'Uniform Solid Border' },
                { id: 'polaroid', label: 'Classic Polaroid Frame' },
                { id: 'rounded', label: 'Rounded Frame' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setStyle(item.id);
                  setResult(null);
                }}
                className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                  style === item.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Live preview */}
          <div
            className="flex justify-center rounded-xl border border-slate-200 p-5"
            style={{
              backgroundColor: '#f1f5f9',
              backgroundImage:
                'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
            }}
          >
            <canvas ref={canvasRef} className="max-w-full shadow-md" />
          </div>

          {/* Border Controls */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Border Width</span>
                <span className="font-mono">{borderPx} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={240}
                step={2}
                value={borderPx}
                onChange={(e) => {
                  setBorderPx(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Border Color</label>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => {
                    setBorderColor(e.target.value);
                    setResult(null);
                  }}
                  className="h-8 w-10 cursor-pointer rounded border border-slate-300"
                />
                {SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`Set color ${swatch}`}
                    onClick={() => {
                      setBorderColor(swatch);
                      setResult(null);
                    }}
                    className={`h-6 w-6 cursor-pointer rounded-full border ${
                      borderColor.toLowerCase() === swatch
                        ? 'ring-2 ring-blue-500 ring-offset-1'
                        : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Corner Radius {style !== 'rounded' && '(Rounded style)'}</span>
                <span className="font-mono">{cornerRadius} px</span>
              </div>
              <input
                type="range"
                min={0}
                max={160}
                step={2}
                disabled={style !== 'rounded'}
                value={cornerRadius}
                onChange={(e) => {
                  setCornerRadius(Number(e.target.value));
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600 disabled:opacity-40"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as BorderOutputFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Best for Rounded Transparency)</option>
                <option value="image/jpeg">JPG</option>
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
                Lossless PNG keeps crisp frame edges and transparent outer corners.
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleExport}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Square className="h-4 w-4" />
            {processing ? 'Framing...' : 'Render Framed Image'}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Framed image ready (${result.width} × ${result.height} px, ${formatBytes(result.blob.size)}).`}
          buttonText="Download Framed Image"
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

export default AddBorderImage;
