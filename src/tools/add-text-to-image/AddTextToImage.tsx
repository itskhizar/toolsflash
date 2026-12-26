import React, { useEffect, useRef, useState } from 'react';
import { Type } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { loadImageFromFile, type LoadedImage } from '@/lib/canvas-utils';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  exportTextOverlayImage,
  renderTextOverlayToCanvas,
  type AnchorPreset,
  type FontFamilyChoice,
  type TextOutputFormat,
  type TextOverlayOptions,
} from './logic';

const ANCHOR_GRID: { id: AnchorPreset; label: string }[] = [
  { id: 'top-left', label: 'TL' },
  { id: 'top-center', label: 'TC' },
  { id: 'top-right', label: 'TR' },
  { id: 'middle-left', label: 'ML' },
  { id: 'center', label: 'C' },
  { id: 'middle-right', label: 'MR' },
  { id: 'bottom-left', label: 'BL' },
  { id: 'bottom-center', label: 'BC' },
  { id: 'bottom-right', label: 'BR' },
];

export const AddTextToImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [opts, setOpts] = useState<TextOverlayOptions>({
    text: 'ToolsFlash',
    fontFamily: 'sans',
    fontSize: 56,
    bold: true,
    textColor: '#ffffff',
    strokeColor: '#0f172a',
    strokeWidth: 3,
    dropShadow: true,
    opacity: 1,
    preset: 'bottom-center',
    offsetXPercent: 0,
    offsetYPercent: 0,
    maxCharsPerLine: 28,
  });
  const [format, setFormat] = useState<TextOutputFormat>('image/png');
  const [quality, setQuality] = useState(0.92);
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
    const scale = Math.min(1, 660 / loaded.width, 400 / loaded.height);
    renderTextOverlayToCanvas(loaded.img, loaded.width, loaded.height, canvas, opts, scale);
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
      const suggestedSize = Math.max(20, Math.min(140, Math.round(nextLoaded.width * 0.06)));
      setOpts((prev) => ({ ...prev, fontSize: suggestedSize }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not decode image.');
    }
  };

  const updateOpt = <K extends keyof TextOverlayOptions>(key: K, value: TextOverlayOptions[K]) => {
    setOpts((prev) => ({ ...prev, [key]: value }));
    setResult(null);
  };

  const handleExport = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const out = await exportTextOverlayImage(file, opts, format, quality);
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${sanitizeFilename(file.name, 'image')}-text.${ext}`;
      setResult({ blob: out.blob, filename });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export captioned image.');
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
        title="Drop an image to overlay text or watermark"
        subtitle="Multi-line captions, stroke outline, drop shadow, and 9-point placement"
      />

      {file && loaded && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{file.name}</span>
            <span className="font-mono">
              {loaded.width} &times; {loaded.height} px
            </span>
          </div>

          {/* Live Canvas Preview */}
          <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-3">
            <canvas ref={canvasRef} className="max-w-full rounded-lg shadow-xs" />
          </div>

          {/* Text input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Overlay Text (multi-line supported)
            </label>
            <textarea
              rows={2}
              value={opts.text}
              onChange={(e) => updateOpt('text', e.target.value)}
              placeholder="Enter caption or watermark text..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Typography & Color Controls */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Font Family</label>
              <select
                value={opts.fontFamily}
                onChange={(e) => updateOpt('fontFamily', e.target.value as FontFamilyChoice)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="sans">Sans-Serif</option>
                <option value="serif">Serif</option>
                <option value="mono">Monospace</option>
              </select>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Font Size</span>
                <span className="font-mono">{opts.fontSize}px</span>
              </div>
              <input
                type="range"
                min={14}
                max={220}
                step={2}
                value={opts.fontSize}
                onChange={(e) => updateOpt('fontSize', Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Opacity</span>
                <span className="font-mono">{Math.round(opts.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={opts.opacity}
                onChange={(e) => updateOpt('opacity', Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Stroke Outline</span>
                <span className="font-mono">{opts.strokeWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                step={1}
                value={opts.strokeWidth}
                onChange={(e) => updateOpt('strokeWidth', Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Fill:</span>
              <input
                type="color"
                value={opts.textColor}
                onChange={(e) => updateOpt('textColor', e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-slate-300"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Stroke:</span>
              <input
                type="color"
                value={opts.strokeColor}
                onChange={(e) => updateOpt('strokeColor', e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-slate-300"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={opts.bold}
                onChange={(e) => updateOpt('bold', e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Bold
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={opts.dropShadow}
                onChange={(e) => updateOpt('dropShadow', e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Drop Shadow
            </label>
          </div>

          {/* 9-point placement grid + fine X/Y sliders */}
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-3">
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700">9-Point Position</p>
              <div className="grid max-w-[160px] grid-cols-3 gap-1">
                {ANCHOR_GRID.map((cell) => (
                  <button
                    key={cell.id}
                    type="button"
                    onClick={() => {
                      setOpts((prev) => ({
                        ...prev,
                        preset: cell.id,
                        offsetXPercent: 0,
                        offsetYPercent: 0,
                      }));
                      setResult(null);
                    }}
                    className={`cursor-pointer rounded border py-1.5 text-[11px] font-bold ${
                      opts.preset === cell.id
                        ? 'border-blue-500 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cell.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Fine X Offset</span>
                <span className="font-mono">{opts.offsetXPercent}%</span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={opts.offsetXPercent}
                onChange={(e) => updateOpt('offsetXPercent', Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
              <div className="mt-3 flex justify-between text-xs font-semibold text-slate-700">
                <span>Fine Y Offset</span>
                <span className="font-mono">{opts.offsetYPercent}%</span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={opts.offsetYPercent}
                onChange={(e) => updateOpt('offsetYPercent', Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as TextOutputFormat);
                  setResult(null);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="image/png">PNG (Crisp Text)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
              {format !== 'image/png' && (
                <div className="mt-2">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600">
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
                    className="mt-1 w-full accent-blue-600"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleExport}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Type className="h-4 w-4" />
            {processing ? 'Rendering...' : 'Render Image with Text'}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Captioned image ready (${formatBytes(result.blob.size)}).`}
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

export default AddTextToImage;
