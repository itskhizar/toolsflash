import React, { useEffect, useState } from 'react';
import { RefreshCw, Download, Archive } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { downloadBlob, formatBytes } from '@/lib/download';
import { computeCompressionDelta, convertPngToJpgFile, type PngToJpgItem } from './logic';

export const PngToJpg: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState<number>(0.88);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PngToJpgItem[]>([]);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    };
  }, [results]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setProgress(0);
    setError(null);
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setResults([]);
    try {
      const out: PngToJpgItem[] = [];
      for (let i = 0; i < files.length; i++) {
        out.push(await convertPngToJpgFile(files[i], quality, bgColor));
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setResults(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PNG to JPG conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleZipAll = async () => {
    if (results.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of results) {
      zip.file(item.filename, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'toolsflash-png-to-jpg.zip');
  };

  const totalOrig = results.reduce((sum, item) => sum + item.originalSize, 0);
  const totalOut = results.reduce((sum, item) => sum + item.blob.size, 0);
  const totalDelta = computeCompressionDelta(totalOrig, totalOut);

  return (
    <div className="space-y-5">
      <Dropzone
        accept="image/png,.png"
        multiple
        onFiles={(incoming) => {
          setFiles(incoming);
          setResults([]);
          setError(null);
        }}
        title="Drop PNG images here to convert to JPG"
        subtitle="Batch convert PNG to lightweight JPG with custom transparency background fill"
      />

      {files.length > 0 && (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>JPG Quality</span>
              <span className="font-mono">{Math.round(quality * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1}
              step={0.02}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-3 w-full accent-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Transparent Area Fill Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded border border-slate-300"
              />
              <span className="font-mono text-xs text-slate-600">{bgColor}</span>
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={processing}
              onClick={handleConvert}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
              {processing ? 'Converting...' : `Convert ${files.length} PNG(s) to JPG`}
            </button>
          </div>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label="Converting PNG images to JPG..." />}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Converted {results.length} PNG file(s) to JPG!
              </p>
              <p className="font-mono text-xs text-emerald-800">
                Total: {formatBytes(totalOrig)} &rarr; {formatBytes(totalOut)}{' '}
                {totalDelta.isSmaller
                  ? `(Saved ${formatBytes(totalDelta.savedBytes)} / ${totalDelta.savedPercent}%)`
                  : `(+${formatBytes(Math.abs(totalDelta.savedBytes))})`}
              </p>
            </div>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleZipAll}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Archive className="h-4 w-4" />
                Download All (ZIP)
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <img
                  src={item.previewUrl}
                  alt={item.filename}
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">{item.filename}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {formatBytes(item.originalSize)} &rarr; {formatBytes(item.blob.size)}
                  </p>
                  <p
                    className={`font-mono text-[11px] font-semibold ${
                      item.delta.isSmaller ? 'text-emerald-600' : 'text-slate-500'
                    }`}
                  >
                    {item.delta.isSmaller
                      ? `-${item.delta.savedPercent}% (${formatBytes(item.delta.savedBytes)} saved)`
                      : `${item.width}×${item.height} px`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(item.blob, item.filename)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PngToJpg;
