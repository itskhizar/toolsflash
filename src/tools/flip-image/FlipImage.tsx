import React, { useEffect, useRef, useState } from 'react';
import {
  FlipHorizontal2,
  FlipVertical2,
  RotateCw,
  RotateCcw,
  RefreshCw,
  Download,
} from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  computeTransformedDimensions,
  exportTransformedImage,
  normalizeRotation,
  renderTransformedToCanvas,
  type FlipOutputFormat,
  type RotationDegrees,
} from './logic';

export const FlipImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [rotationDeg, setRotationDeg] = useState<RotationDegrees>(0);
  const [format, setFormat] = useState<FlipOutputFormat>('image/png');
  const [quality, setQuality] = useState(0.92);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    width: number;
    height: number;
  } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      loaded?.revoke();
    };
  }, [loaded]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loaded) return;
    const outDims = computeTransformedDimensions(loaded.width, loaded.height, rotationDeg);
    const scale = Math.min(1, 640 / outDims.width, 380 / outDims.height);
    const targetW = Math.max(1, Math.round(outDims.width * scale));
    const targetH = Math.max(1, Math.round(outDims.height * scale));
    renderTransformedToCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      canvas,
      { flipH, flipV, rotationDeg },
      targetW,
      targetH
    );
  }, [loaded, flipH, flipV, rotationDeg]);

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    setError(null);
    setResult(null);
    try {
      const nextLoaded = await loadImageFromFile(incoming);
      setFile(incoming);
      setLoaded(nextLoaded);
      setFlipH(false);
      setFlipV(false);
      setRotationDeg(0);
      if (incoming.type === 'image/jpeg' || incoming.type === 'image/webp' || incoming.type === 'image/png') {
        setFormat(incoming.type);
      } else {
        setFormat('image/png');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleExport = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const out = await exportTransformedImage(file, { flipH, flipV, rotationDeg }, format, quality);
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${sanitizeFilename(file.name, 'image')}-flipped.${ext}`;
      setResult({ blob: out.blob, filename, width: out.width, height: out.height });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setProcessing(false);
    }
  };

  const outDims = loaded
    ? computeTransformedDimensions(loaded.width, loaded.height, rotationDeg)
    : null;

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple={false}
        onFiles={handleFiles}
        title="Drop an image to flip or rotate"
        subtitle="Mirror horizontally/vertically or rotate 90° and 180° locally"
      />

      {file && loaded && outDims && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              Output: {outDims.width} &times; {outDims.height} px &middot; Rotated {rotationDeg}°
              {flipH ? ' · Flip H' : ''}
              {flipV ? ' · Flip V' : ''}
            </span>
          </div>

          {/* Interactive Transform Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setFlipH((v) => !v);
                setResult(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                flipH
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FlipHorizontal2 className="h-4 w-4" />
              Flip Horizontal
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipV((v) => !v);
                setResult(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                flipV
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FlipVertical2 className="h-4 w-4" />
              Flip Vertical
            </button>
            <button
              type="button"
              onClick={() => {
                setRotationDeg((r) => normalizeRotation(r + 90));
                setResult(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCw className="h-4 w-4" />
              Rotate 90° CW
            </button>
            <button
              type="button"
              onClick={() => {
                setRotationDeg((r) => normalizeRotation(r - 90));
                setResult(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" />
              Rotate 90° CCW
            </button>
            <button
              type="button"
              onClick={() => {
                setRotationDeg((r) => normalizeRotation(r + 180));
                setResult(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw className="h-4 w-4" />
              Rotate 180°
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipH(false);
                setFlipV(false);
                setRotationDeg(0);
                setResult(null);
              }}
              className="ml-auto cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Reset
            </button>
          </div>

          {/* Live Canvas Preview */}
          <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-4">
            <canvas ref={previewCanvasRef} className="max-w-full rounded-lg shadow-xs" />
          </div>

          {/* Format + Quality */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as FlipOutputFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Lossless)</option>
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
                Lossless PNG keeps crisp pixel edges and alpha transparency.
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleExport}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {processing ? 'Rendering...' : 'Render Transformed Image'}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Transformed image ready (${result.width} × ${result.height} px, ${formatBytes(result.blob.size)}).`}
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

export default FlipImage;
