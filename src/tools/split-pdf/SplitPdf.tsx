import React, { useState } from 'react';
import { Scissors, Download, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { getPdfPageCount } from '@/tools/merge-pdf/logic';
import { extractPdfPages, splitPdfIntoSinglePages } from './logic';

type SplitMode = 'range' | 'all';

interface GeneratedFile {
  filename: string;
  blob: Blob;
  label: string;
}

export const SplitPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [mode, setMode] = useState<SplitMode>('range');
  const [rangeInput, setRangeInput] = useState('1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<GeneratedFile[]>([]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setOutputs([]);
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    try {
      const buf = await file.arrayBuffer();
      const pages = await getPdfPageCount(buf);
      setTotalPages(pages);
      setRangeInput(pages > 1 ? `1-${Math.min(pages, 3)}` : '1');
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError('Could not open this PDF. It may be corrupted or encrypted with an open password.');
      setFileItem(null);
      setTotalPages(0);
    }
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setOutputs([]);
    setError(null);
    setProgress(0);
  };

  const handleSplit = async () => {
    if (!fileItem) return;
    setError(null);
    setOutputs([]);
    setIsProcessing(true);
    setProgress(15);

    try {
      const buffer = await fileItem.file.arrayBuffer();
      const base = sanitizeFilename(fileItem.file.name, 'document');

      if (mode === 'range') {
        const res = await extractPdfPages(buffer, rangeInput, base);
        setProgress(100);
        setOutputs([
          {
            filename: res.filename,
            blob: new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' }),
            label: res.label,
          },
        ]);
      } else {
        const resList = await splitPdfIntoSinglePages(buffer, base, (p) => setProgress(p));
        setOutputs(
          resList.map((r) => ({
            filename: r.filename,
            blob: new Blob([new Uint8Array(r.bytes)], { type: 'application/pdf' }),
            label: r.label,
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Extract specific page ranges or split every page into separate PDFs"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('range');
                setOutputs([]);
              }}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                mode === 'range'
                  ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Extract Page Range</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Save chosen pages (e.g. 1-3, 5) into one new PDF
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('all');
                setOutputs([]);
              }}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                mode === 'all'
                  ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Split Every Page</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Create {totalPages} individual 1-page PDF files
              </p>
            </button>
          </div>

          {mode === 'range' && (
            <div>
              <label htmlFor="split-page-range" className="block text-xs font-semibold text-slate-700">
                Pages to extract (1 to {totalPages})
              </label>
              <input
                id="split-page-range"
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder={`e.g. 1-${Math.min(3, totalPages)}, ${totalPages}`}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="mt-1 text-xs text-slate-500">
                Use commas for separate pages and hyphens for ranges (e.g., <code>1-3, 5, 7-9</code>).
              </p>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleSplit}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" aria-hidden="true" />
              {isProcessing
                ? 'Splitting...'
                : mode === 'range'
                  ? 'Extract Pages'
                  : `Split Into ${totalPages} PDFs`}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Splitting PDF locally..." />}

      {outputs.length === 1 && (
        <DownloadButton
          filename={outputs[0].filename}
          sizeBytes={outputs[0].blob.size}
          summary={outputs[0].label}
          buttonText="Download Extracted PDF"
          onDownload={() => downloadBlob(outputs[0].blob, outputs[0].filename)}
          onReset={handleReset}
        />
      )}

      {outputs.length > 1 && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Split complete — {outputs.length} files ready
              </p>
              <p className="text-xs text-emerald-800">
                Download individual pages below or start over with another PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Start Over
            </button>
          </div>

          <ul className="max-h-72 divide-y divide-emerald-100 overflow-y-auto rounded-xl border border-emerald-200 bg-white">
            {outputs.map((out) => (
              <li key={out.filename} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium text-slate-900">
                    {out.filename}
                  </p>
                  <p className="text-xs text-slate-500">
                    {out.label} &middot; {formatBytes(out.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(out.blob, out.filename)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SplitPdf;
