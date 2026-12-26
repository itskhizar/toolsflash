import React, { useState } from 'react';
import { Download, Archive, Image as ImageIcon } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { bundleImagesAsZip, renderPdfToImages, type RenderedPdfPage } from './logic';

export const PdfToJpg: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [scale, setScale] = useState<number>(1.8);
  const [quality, setQuality] = useState<number>(0.9);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState<RenderedPdfPage[]>([]);

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setPages([]);
    setProgress(5);
    setStatus('Reading PDF...');
    try {
      const rendered = await renderPdfToImages(
        file,
        {
          format,
          scale,
          quality,
          baseName: sanitizeFilename(file.name, 'pdf'),
        },
        (pct, lbl) => {
          setProgress(pct);
          setStatus(lbl);
        }
      );
      setPages(rendered);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert PDF pages.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (pages.length === 0) return;
    const zipBlob = await bundleImagesAsZip(pages);
    downloadBlob(zipBlob, `${sanitizeFilename(file?.name || 'pdf', 'pdf')}-images.zip`);
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        onFiles={(files) => {
          if (files[0]) {
            setFile(files[0]);
            setPages([]);
            setError(null);
          }
        }}
        title="Drop a PDF file to convert pages into JPG or PNG"
        subtitle="Renders every page crisply inside your browser"
      />

      {file && (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Output Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png')}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="image/jpeg">JPG (Smaller size)</option>
              <option value="image/png">PNG (Lossless crisp text)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Resolution</label>
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value={1.2}>Web (1.2x)</option>
              <option value={1.8}>Standard HD (1.8x)</option>
              <option value={2.5}>Print / Ultra Sharp (2.5x)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={processing}
              onClick={handleConvert}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <ImageIcon className="h-4 w-4" />
              {processing ? 'Converting...' : 'Convert PDF'}
            </button>
          </div>

          {format === 'image/jpeg' && (
            <div className="sm:col-span-3">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>JPEG Quality</span>
                <span className="font-mono">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </div>
          )}
        </div>
      )}

      {processing && <ProgressBar progress={progress} label={status} />}
      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-semibold text-slate-900">
              Converted {pages.length} {pages.length === 1 ? 'page' : 'pages'} locally!
            </p>
            {pages.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Archive className="h-4 w-4" />
                Download All as ZIP
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {pages.map((p) => (
              <div
                key={p.pageNumber}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <img
                  src={p.dataUrl}
                  alt={`PDF page ${p.pageNumber}`}
                  className="aspect-[3/4] w-full border-b border-slate-100 bg-slate-50 object-contain p-2"
                />
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">Page {p.pageNumber}</p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {p.width}&times;{p.height} &middot; {formatBytes(p.blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(p.blob, p.filename)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfToJpg;
