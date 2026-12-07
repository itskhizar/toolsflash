import React, { useEffect, useState } from 'react';
import { Minimize2 } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  calculateSavings,
  compressImageFile,
  getOutputExtension,
  type OutputImageFormat,
} from './logic';

interface CompressedResult {
  file: File;
  filename: string;
  previewUrl: string;
  savedPercent: number;
}

export const CompressImage: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState<number>(80);
  const [maxSizeMB, setMaxSizeMB] = useState<number>(1);
  const [maxDimension, setMaxDimension] = useState<number>(1920);
  const [outputFormat, setOutputFormat] = useState<OutputImageFormat>('original');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompressedResult | null>(null);

  useEffect(() => {
    return () => {
      if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    };
  }, [sourcePreviewUrl, result]);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a JPEG, PNG, or WebP image file.');
      return;
    }

    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);

    setSourceFile(file);
    setSourcePreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleReset = () => {
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    setSourceFile(null);
    setSourcePreviewUrl(null);
    setResult(null);
    setError(null);
    setProgress(0);
  };

  const handleCompress = async () => {
    if (!sourceFile) return;
    setError(null);
    setIsProcessing(true);
    setProgress(5);

    try {
      const compressed = await compressImageFile(
        sourceFile,
        {
          quality: quality / 100,
          maxSizeMB,
          maxWidthOrHeight: maxDimension,
          outputFormat,
        },
        (p) => setProgress(p)
      );

      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
      const ext = getOutputExtension(outputFormat, sourceFile.name);
      const filename = `${sanitizeFilename(sourceFile.name, 'image')}-compressed.${ext}`;
      const savings = calculateSavings(sourceFile.size, compressed.size);

      setResult({
        file: compressed,
        filename,
        previewUrl: URL.createObjectURL(compressed),
        savedPercent: savings.savedPercent,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress image.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        disabled={isProcessing}
        label="Drop a JPG, PNG, or WebP image here"
        hint="Runs in a browser Web Worker — zero server uploads"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {sourceFile && (
        <div className="mt-5 space-y-5">
          {/* Controls */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="img-quality" className="text-xs font-semibold text-slate-700">
                    Quality
                  </label>
                  <span className="rounded-md bg-blue-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-700">
                    {quality}%
                  </span>
                </div>
                <input
                  id="img-quality"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                  <span>Smaller file</span>
                  <span>Higher detail</span>
                </div>
              </div>

              <div>
                <label htmlFor="img-format" className="block text-xs font-semibold text-slate-700">
                  Output Format
                </label>
                <select
                  id="img-format"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputImageFormat)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value="original">Keep Original ({sourceFile.type.replace('image/', '').toUpperCase()})</option>
                  <option value="image/webp">WebP (Best compression)</option>
                  <option value="image/jpeg">JPEG (Universal compatibility)</option>
                  <option value="image/png">PNG (Lossless / transparency)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="img-max-size" className="block text-xs font-semibold text-slate-700">
                    Target Max Size (MB)
                  </label>
                  <div className="flex flex-wrap gap-1" role="group" aria-label="Target file size presets">
                    {[
                      { label: '100 KB', mb: 0.1 },
                      { label: '200 KB', mb: 0.2 },
                      { label: '500 KB', mb: 0.5 },
                      { label: '1 MB', mb: 1 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setMaxSizeMB(preset.mb)}
                        className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          Math.abs(maxSizeMB - preset.mb) < 0.001
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="img-max-size"
                  type="number"
                  min={0.05}
                  max={50}
                  step={0.05}
                  value={maxSizeMB}
                  onChange={(e) => setMaxSizeMB(Number(e.target.value) || 0.2)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="img-max-dim" className="block text-xs font-semibold text-slate-700">
                  Max Width / Height (px)
                </label>
                <input
                  id="img-max-dim"
                  type="number"
                  min={100}
                  max={8000}
                  step={100}
                  value={maxDimension}
                  onChange={(e) => setMaxDimension(Number(e.target.value) || 1920)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-600">
                Original: <strong className="text-slate-900">{sourceFile.name}</strong> (
                {formatBytes(sourceFile.size)})
              </p>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleCompress}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
                {isProcessing ? 'Compressing...' : 'Compress Image'}
              </button>
            </div>
          </div>

          {isProcessing && <ProgressBar progress={progress} label="Optimizing image in Web Worker..." />}

          {/* Side-by-side preview */}
          <div className="grid gap-4 sm:grid-cols-2">
            {sourcePreviewUrl && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Original</span>
                  <span className="font-mono">{formatBytes(sourceFile.size)}</span>
                </div>
                <img
                  src={sourcePreviewUrl}
                  alt="Original preview"
                  className="max-h-60 w-full rounded-lg bg-slate-100 object-contain"
                />
              </div>
            )}

            {result && (
              <div className="overflow-hidden rounded-xl border border-emerald-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-emerald-700">
                  <span>Compressed</span>
                  <span className="font-mono">
                    {formatBytes(result.file.size)} (
                    {result.savedPercent >= 0 ? `-${result.savedPercent}%` : 'Larger'})
                  </span>
                </div>
                <img
                  src={result.previewUrl}
                  alt="Compressed preview"
                  className="max-h-60 w-full rounded-lg bg-slate-100 object-contain"
                />
              </div>
            )}
          </div>

          {result && (
            <DownloadButton
              filename={result.filename}
              sizeBytes={result.file.size}
              summary={
                result.savedPercent > 0
                  ? `Reduced file size by ${result.savedPercent}% (${formatBytes(sourceFile.size)} → ${formatBytes(result.file.size)}).`
                  : `Output file is ${formatBytes(result.file.size)}. Try lowering quality or switching to WebP for even smaller files.`
              }
              buttonText="Download Compressed Image"
              onDownload={() => downloadBlob(result.file, result.filename)}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CompressImage;
