import React, { useState } from 'react';
import { Hash } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  addPageNumbersToPdf,
  formatPageNumberLabel,
  getPageNumbersPdfCount,
  type PageNumberFormat,
  type PageNumberPosition,
} from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  numberedCount: number;
  totalPages: number;
}

const POSITION_GRID: Array<{ value: PageNumberPosition; label: string }> = [
  { value: 'top-left', label: 'Top Left' },
  { value: 'top-center', label: 'Top Center' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-center', label: 'Bottom Center' },
  { value: 'bottom-right', label: 'Bottom Right' },
];

const FORMAT_OPTIONS: Array<{ value: PageNumberFormat; label: string }> = [
  { value: 'number', label: '1, 2, 3' },
  { value: 'page-n', label: 'Page 1, Page 2' },
  { value: 'n-of-total-slash', label: '1 / N' },
  { value: 'page-n-of-total', label: 'Page 1 of N' },
];

export const AddPageNumbersPdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [format, setFormat] = useState<PageNumberFormat>('page-n-of-total');
  const [position, setPosition] = useState<PageNumberPosition>('bottom-center');
  const [startNumber, setStartNumber] = useState(1);
  const [skipFirstPage, setSkipFirstPage] = useState(false);
  const [fontSize, setFontSize] = useState(11);
  const [marginPt, setMarginPt] = useState(24);
  const [colorHex, setColorHex] = useState('#334155');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setOutput(null);
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    try {
      const buf = await file.arrayBuffer();
      const pages = await getPageNumbersPdfCount(buf);
      setTotalPages(pages);
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError('Could not read this PDF. It may be corrupted or encrypted with an open password.');
      setFileItem(null);
      setTotalPages(0);
    }
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleApply = async () => {
    if (!fileItem) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(25);

    try {
      const buf = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await addPageNumbersToPdf(buf, {
        format,
        position,
        startNumber,
        skipFirstPage,
        fontSize,
        marginPt,
        colorHex,
      });
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-numbered.pdf`,
        numberedCount: res.numberedCount,
        totalPages: res.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add page numbers.');
    } finally {
      setIsProcessing(false);
    }
  };

  const sampleTotal = Math.max(
    startNumber,
    startNumber + Math.max(0, (skipFirstPage ? totalPages - 1 : totalPages) - 1)
  );
  const sampleLabel = formatPageNumberLabel(startNumber, sampleTotal, format);

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Stamp customizable page numbers in headers or footers locally in your browser"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="page-num-format"
                className="block text-xs font-semibold text-slate-700"
              >
                Numbering format
              </label>
              <select
                id="page-num-format"
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as PageNumberFormat);
                  setOutput(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                Preview:{' '}
                <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-slate-800 ring-1 ring-slate-200">
                  {sampleLabel}
                </span>
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700">Position (6 presets)</p>
              <div className="grid grid-cols-3 gap-1.5">
                {POSITION_GRID.map((pos) => (
                  <button
                    key={pos.value}
                    type="button"
                    onClick={() => {
                      setPosition(pos.value);
                      setOutput(null);
                    }}
                    className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-xs font-semibold transition-all ${
                      position === pos.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label
                htmlFor="page-num-start"
                className="block text-xs font-semibold text-slate-700"
              >
                Starting number
              </label>
              <input
                id="page-num-start"
                type="number"
                min={1}
                value={startNumber}
                onChange={(e) => {
                  setStartNumber(Math.max(1, Number.parseInt(e.target.value || '1', 10)));
                  setOutput(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="page-num-size"
                className="block text-xs font-semibold text-slate-700"
              >
                Font size (pt)
              </label>
              <input
                id="page-num-size"
                type="number"
                min={6}
                max={36}
                value={fontSize}
                onChange={(e) => {
                  setFontSize(Math.min(36, Math.max(6, Number(e.target.value || 11))));
                  setOutput(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="page-num-margin"
                className="block text-xs font-semibold text-slate-700"
              >
                Edge margin (pt)
              </label>
              <input
                id="page-num-margin"
                type="number"
                min={4}
                max={144}
                value={marginPt}
                onChange={(e) => {
                  setMarginPt(Math.min(144, Math.max(4, Number(e.target.value || 24))));
                  setOutput(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="page-num-color"
                className="block text-xs font-semibold text-slate-700"
              >
                Text color
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5">
                <input
                  id="page-num-color"
                  type="color"
                  value={colorHex}
                  onChange={(e) => {
                    setColorHex(e.target.value);
                    setOutput(null);
                  }}
                  className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs text-slate-700">{colorHex}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={skipFirstPage}
                onChange={(e) => {
                  setSkipFirstPage(e.target.checked);
                  setOutput(null);
                }}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Skip first page (leave cover page unnumbered)
            </label>

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleApply}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Hash className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Stamping...' : 'Add Page Numbers'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Stamping page numbers locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Stamped page numbers on ${output.numberedCount} of ${output.totalPages} ${
            output.totalPages === 1 ? 'page' : 'pages'
          }.`}
          buttonText="Download Numbered PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default AddPageNumbersPdf;
