import React, { useState } from 'react';
import { Download, Archive, Image as ImageIcon, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  bundlePngsAsZip,
  estimateRasterMegapixels,
  renderPdfToPngs,
  type RenderedPngPage,
} from './logic';

const SCALE_OPTIONS = [
  { value: 1, label: '1x (72 DPI — Fast Preview)' },
  { value: 1.5, label: '1.5x (108 DPI — Web Crisp)' },
  { value: 2, label: '2x (144 DPI — Sharp HD)' },
  { value: 3, label: '3x (216 DPI — Print / Retina)' },
];

export const PdfToPng: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [scale, setScale] = useState<number>(2);
  const [whiteBackground, setWhiteBackground] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState<RenderedPngPage[]>([]);

  const handleFilesSelected = (files: File[]) => {
    setError(null);
    setPages([]);
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    setFileItem({
      id: `${file.name}-${Date.now()}`,
      file,
      meta: 'Ready for lossless PNG rendering',
    });
  };

  const handleReset = () => {
    setFileItem(null);
    setPages([]);
    setError(null);
    setProgress(0);
    setStatus('');
  };

  const handleConvert = async () => {
    if (!fileItem) return;
    setProcessing(true);
    setError(null);
    setPages([]);
    setProgress(5);
    setStatus('Loading PDF renderer...');

    try {
      const rendered = await renderPdfToPngs(
        fileItem.file,
        {
          scale,
          baseName: sanitizeFilename(fileItem.file.name, 'document'),
          whiteBackground,
        },
        (pct, lbl) => {
          setProgress(pct);
          setStatus(lbl);
        }
      );
      setPages(rendered);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to convert PDF pages to PNG. Ensure the file is not password-locked.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (pages.length === 0) return;
    setZipping(true);
    try {
      const zipBlob = await bundlePngsAsZip(pages);
      const base = sanitizeFilename(fileItem?.file.name || 'document', 'document');
      downloadBlob(zipBlob, `${base}-png-pages.zip`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build ZIP archive.');
    } finally {
      setZipping(false);
    }
  };

  // Standard US Letter (612 x 792 pt) estimate for user guidance
  const estMp = estimateRasterMegapixels(612, 792, scale);

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={processing}
        label="Drop a PDF file here or click to browse"
        hint="Renders every PDF page into lossless PNG images right inside your browser"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && (
        <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label htmlFor="pdf-png-scale" className="block text-xs font-semibold text-slate-700">
                Render resolution scale
              </label>
              <select
                id="pdf-png-scale"
                value={scale}
                onChange={(e) => {
                  setScale(Number(e.target.value));
                  setPages([]);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {SCALE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Approx. <span className="font-mono font-semibold">{estMp} MP</span> per standard
                Letter page.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={processing}
                onClick={handleConvert}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                {processing ? 'Rendering PNGs...' : 'Convert to PNG'}
              </button>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={whiteBackground}
              onChange={(e) => {
                setWhiteBackground(e.target.checked);
                setPages([]);
              }}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Fill white page background (recommended for documents)
          </label>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label={status} />}

      {pages.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Converted {pages.length} {pages.length === 1 ? 'page' : 'pages'} to lossless PNG
              </p>
              <p className="text-xs text-emerald-800">
                Save individual pages below or download all pages in one ZIP file.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {pages.length > 1 && (
                <button
                  type="button"
                  disabled={zipping}
                  onClick={handleDownloadZip}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  {zipping ? 'Creating ZIP...' : 'Download All as ZIP'}
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Start Over
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {pages.map((p) => (
              <div
                key={p.pageNumber}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <img
                  src={p.dataUrl}
                  alt={`Rendered PNG for page ${p.pageNumber}`}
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
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    PNG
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

export default PdfToPng;
