import React, { useEffect, useState } from 'react';
import { Code2, FileUp, Lock, Unlock, ImageDown } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { parseSvgDimensions, renderSvgToPngBlob, sanitizeSvgMarkup } from './logic';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="48" fill="#2563eb"/>
  <path d="M132 48L72 132h46l-10 60 60-84h-46l10-60z" fill="#ffffff"/>
</svg>`;

export const SvgToPng: React.FC = () => {
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [svgText, setSvgText] = useState<string>('');
  const [sourceName, setSourceName] = useState<string>('vector-graphic');
  const [baseDims, setBaseDims] = useState<{ w: number; h: number }>({ w: 512, h: 512 });
  const [scale, setScale] = useState<number>(2);
  const [outWidth, setOutWidth] = useState<number>(1024);
  const [outHeight, setOutHeight] = useState<number>(1024);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [transparentBg, setTransparentBg] = useState<boolean>(true);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; previewUrl: string } | null>(
    null
  );
  const [svgPreviewUrl, setSvgPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!svgText.trim() || !/<svg\b/i.test(svgText)) {
      setSvgPreviewUrl(null);
      return;
    }
    const clean = sanitizeSvgMarkup(svgText);
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    setSvgPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [svgText]);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result]);

  const applySvgSource = (raw: string, filename: string, nextScale = scale) => {
    const parsed = parseSvgDimensions(raw);
    setSvgText(raw);
    setSourceName(filename);
    setBaseDims({ w: parsed.width, h: parsed.height });
    setOutWidth(Math.min(8192, Math.max(1, Math.round(parsed.width * nextScale))));
    setOutHeight(Math.min(8192, Math.max(1, Math.round(parsed.height * nextScale))));
    setResult(null);
    setError(null);
  };

  const handleFiles = async (files: File[]) => {
    const incoming = files[0];
    if (!incoming) return;
    try {
      const text = await incoming.text();
      if (!/<svg\b/i.test(text)) {
        setError('This file does not appear to be valid SVG XML.');
        return;
      }
      applySvgSource(text, incoming.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read SVG file.');
    }
  };

  const handleScaleSelect = (factor: number) => {
    setScale(factor);
    setOutWidth(Math.min(8192, Math.max(1, Math.round(baseDims.w * factor))));
    setOutHeight(Math.min(8192, Math.max(1, Math.round(baseDims.h * factor))));
    setResult(null);
  };

  const handleWidthChange = (nextW: number) => {
    const safeW = Math.min(8192, Math.max(1, Math.round(nextW || 1)));
    setOutWidth(safeW);
    if (lockRatio && baseDims.w > 0) {
      setOutHeight(Math.min(8192, Math.max(1, Math.round((safeW * baseDims.h) / baseDims.w))));
    }
    setResult(null);
  };

  const handleHeightChange = (nextH: number) => {
    const safeH = Math.min(8192, Math.max(1, Math.round(nextH || 1)));
    setOutHeight(safeH);
    if (lockRatio && baseDims.h > 0) {
      setOutWidth(Math.min(8192, Math.max(1, Math.round((safeH * baseDims.w) / baseDims.h))));
    }
    setResult(null);
  };

  const handleConvert = async () => {
    if (!svgText.trim()) return;
    setProcessing(true);
    setError(null);
    try {
      const blob = await renderSvgToPngBlob(
        svgText,
        outWidth,
        outHeight,
        transparentBg ? null : bgColor
      );
      const filename = `${sanitizeFilename(sourceName, 'svg-graphic')}-${outWidth}x${outHeight}.png`;
      setResult({ blob, filename, previewUrl: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SVG rasterization failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Input Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setInputMode('upload')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
            inputMode === 'upload'
              ? 'border-blue-500 bg-blue-50 text-blue-700'
              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileUp className="h-4 w-4" />
          Upload SVG File
        </button>
        <button
          type="button"
          onClick={() => setInputMode('paste')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
            inputMode === 'paste'
              ? 'border-blue-500 bg-blue-50 text-blue-700'
              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Code2 className="h-4 w-4" />
          Paste SVG Markup
        </button>
        <button
          type="button"
          onClick={() => {
            setInputMode('paste');
            applySvgSource(SAMPLE_SVG, 'sample-icon.svg', 2);
          }}
          className="ml-auto cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
        >
          Load Sample SVG
        </button>
      </div>

      {inputMode === 'upload' ? (
        <Dropzone
          accept=".svg,image/svg+xml"
          multiple={false}
          onFiles={handleFiles}
          title="Drop an SVG file here"
          subtitle="Renders crisp lossless PNG at 1x, 2x, 3x, 4x, or exact custom pixels"
        />
      ) : (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            SVG XML Markup (script tags are automatically stripped)
          </label>
          <textarea
            rows={7}
            value={svgText}
            onChange={(e) => applySvgSource(e.target.value, 'pasted-svg')}
            placeholder='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">...</svg>'
            className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      {svgText.trim() && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{sourceName}</span>
            <span className="font-mono">
              Intrinsic: {baseDims.w} &times; {baseDims.h} px
            </span>
          </div>

          {svgPreviewUrl && (
            <div
              className="flex justify-center rounded-xl border border-slate-200 p-4"
              style={{
                backgroundColor: transparentBg ? '#f8fafc' : bgColor,
                backgroundImage: transparentBg
                  ? 'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)'
                  : undefined,
                backgroundSize: transparentBg ? '16px 16px' : undefined,
                backgroundPosition: transparentBg ? '0 0, 0 8px, 8px -8px, -8px 0px' : undefined,
              }}
            >
              <img
                src={svgPreviewUrl}
                alt="SVG source preview"
                className="max-h-48 max-w-full object-contain"
              />
            </div>
          )}

          {/* Scale Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Scale:</span>
            {[1, 2, 3, 4].map((factor) => (
              <button
                key={factor}
                type="button"
                onClick={() => handleScaleSelect(factor)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  scale === factor &&
                  outWidth === Math.round(baseDims.w * factor) &&
                  outHeight === Math.round(baseDims.h * factor)
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {factor}x ({Math.round(baseDims.w * factor)}&times;{Math.round(baseDims.h * factor)})
              </button>
            ))}
          </div>

          {/* Custom dimensions + Background */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Width (px)</label>
              <input
                type="number"
                min={1}
                max={8192}
                value={outWidth}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Output Height (px)</label>
              <input
                type="number"
                min={1}
                max={8192}
                value={outHeight}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setLockRatio((v) => !v)}
                className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                  lockRatio
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                {lockRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                {lockRatio ? 'Aspect Locked' : 'Free Dimensions'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={transparentBg}
                onChange={(e) => {
                  setTransparentBg(e.target.checked);
                  setResult(null);
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              Transparent Background
            </label>
            {!transparentBg && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">Fill Color:</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    setResult(null);
                  }}
                  className="h-7 w-10 cursor-pointer rounded border border-slate-300"
                />
                <span className="font-mono text-xs text-slate-500">{bgColor}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleConvert}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <ImageDown className="h-4 w-4" />
            {processing ? 'Rendering PNG...' : `Convert to PNG (${outWidth} × ${outHeight})`}
          </button>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <div className="space-y-4">
          <DownloadButton
            filename={result.filename}
            sizeBytes={result.blob.size}
            summary={`Rendered lossless PNG at ${outWidth} × ${outHeight} px (${formatBytes(result.blob.size)}).`}
            buttonText="Download PNG"
            onDownload={() => downloadBlob(result.blob, result.filename)}
            onReset={() => {
              setSvgText('');
              setResult(null);
              setError(null);
            }}
          />
          <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
            <img
              src={result.previewUrl}
              alt="Rendered PNG preview"
              className="max-h-64 rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SvgToPng;
