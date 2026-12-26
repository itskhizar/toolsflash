import React, { useEffect, useRef, useState } from 'react';
import { Circle } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  computeSquareCenterCrop,
  exportRoundCropImage,
  renderRoundCropToCanvas,
  type RoundCropFormat,
  type RoundCropMode,
} from './logic';

export const RoundCropImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [mode, setMode] = useState<RoundCropMode>('circle');
  const [radiusPercent, setRadiusPercent] = useState<number>(18);
  const [ringEnabled, setRingEnabled] = useState<boolean>(false);
  const [ringColor, setRingColor] = useState<string>('#2563eb');
  const [ringWidth, setRingWidth] = useState<number>(14);
  const [format, setFormat] = useState<RoundCropFormat>('image/png');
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
    const sq = computeSquareCenterCrop(loaded.width, loaded.height);
    const fullW = mode === 'circle' ? sq.size : loaded.width;
    const fullH = mode === 'circle' ? sq.size : loaded.height;
    const scale = Math.min(1, 360 / fullW, 360 / fullH);
    renderRoundCropToCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      canvas,
      { mode, radiusPercent, ringEnabled, ringColor, ringWidth },
      scale
    );
  }, [loaded, mode, radiusPercent, ringEnabled, ringColor, ringWidth]);

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    setError(null);
    setResult(null);
    try {
      const nextLoaded = await loadImageFromFile(incoming);
      setFile(incoming);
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
      const out = await exportRoundCropImage(
        file,
        { mode, radiusPercent, ringEnabled, ringColor, ringWidth },
        format,
        0.92
      );
      const ext = format === 'image/webp' ? 'webp' : 'png';
      const suffix = mode === 'circle' ? 'circle' : 'rounded';
      const filename = `${sanitizeFilename(file.name, 'avatar')}-${suffix}.${ext}`;
      setResult({ blob: out.blob, filename, width: out.width, height: out.height });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Round crop failed.');
    } finally {
      setProcessing(false);
    }
  };

  const outDims = loaded
    ? mode === 'circle'
      ? (() => {
          const sq = computeSquareCenterCrop(loaded.width, loaded.height);
          return { w: sq.size, h: sq.size };
        })()
      : { w: loaded.width, h: loaded.height }
    : null;

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.gif,.bmp"
        multiple={false}
        onFiles={handleFiles}
        title="Drop a photo to create a circle or rounded crop"
        subtitle="Transparent PNG or WebP export with optional colored ring border"
      />

      {file && loaded && outDims && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              Output: {outDims.w} &times; {outDims.h} px (transparent background)
            </span>
          </div>

          {/* Shape Toggle */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('circle');
                setResult(null);
              }}
              className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                mode === 'circle'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Circle Crop (1:1 Avatar)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('rounded-rect');
                setResult(null);
              }}
              className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                mode === 'rounded-rect'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Rounded Rectangle
            </button>
          </div>

          {/* Live Transparency Checkerboard Preview */}
          <div
            className="flex justify-center rounded-xl border border-slate-200 p-6"
            style={{
              backgroundColor: '#f8fafc',
              backgroundImage:
                'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
            }}
          >
            <canvas ref={canvasRef} className="max-w-full" />
          </div>

          {/* Controls */}
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === 'rounded-rect' && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Corner Radius</span>
                  <span className="font-mono">{radiusPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={radiusPercent}
                  onChange={(e) => {
                    setRadiusPercent(Number(e.target.value));
                    setResult(null);
                  }}
                  className="mt-2 w-full accent-blue-600"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as RoundCropFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="image/png">PNG (Lossless Transparency)</option>
                <option value="image/webp">WebP (Compact Transparency)</option>
              </select>
            </div>
          </div>

          {/* Optional Ring Stroke */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={ringEnabled}
                onChange={(e) => {
                  setRingEnabled(e.target.checked);
                  setResult(null);
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Add Colored Ring Border
            </label>

            {ringEnabled && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600">Ring Color:</span>
                  <input
                    type="color"
                    value={ringColor}
                    onChange={(e) => {
                      setRingColor(e.target.value);
                      setResult(null);
                    }}
                    className="h-8 w-10 cursor-pointer rounded border border-slate-300"
                  />
                  <span className="font-mono text-xs text-slate-500">{ringColor}</span>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Ring Thickness</span>
                    <span className="font-mono">{ringWidth} px</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={64}
                    step={2}
                    value={ringWidth}
                    onChange={(e) => {
                      setRingWidth(Number(e.target.value));
                      setResult(null);
                    }}
                    className="mt-1.5 w-full accent-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleExport}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Circle className="h-4 w-4" />
            {processing ? 'Rendering...' : 'Render Round Image'}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Transparent ${mode === 'circle' ? 'circle' : 'rounded'} image ready (${result.width} × ${result.height} px, ${formatBytes(result.blob.size)}).`}
          buttonText="Download Transparent Image"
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

export default RoundCropImage;
