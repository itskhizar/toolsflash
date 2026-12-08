import React, { useState } from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown, RotateCcw, Save } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  getRearrangePdfPageCount,
  parsePageOrder,
  rearrangePdfPages,
} from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  outputPageCount: number;
}

export const RearrangePdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const syncOrder = (nextOrder: number[]) => {
    setOrder(nextOrder);
    setManualInput(nextOrder.join(', '));
    setOutput(null);
    setError(null);
  };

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
      const pages = await getRearrangePdfPageCount(buf);
      const initial = Array.from({ length: pages }, (_, i) => i + 1);
      setTotalPages(pages);
      setOrder(initial);
      setManualInput(initial.join(', '));
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError('Could not open this PDF. It may be corrupted or protected with an open password.');
      setFileItem(null);
      setTotalPages(0);
      setOrder([]);
      setManualInput('');
    }
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    syncOrder(next);
  };

  const handleReverseAll = () => {
    syncOrder([...order].reverse());
  };

  const handleResetOrder = () => {
    syncOrder(Array.from({ length: totalPages }, (_, i) => i + 1));
  };

  const handleApplyManualOrder = () => {
    try {
      const parsed = parsePageOrder(manualInput, totalPages);
      syncOrder(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid page order.');
    }
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setOrder([]);
    setManualInput('');
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const handleSave = async () => {
    if (!fileItem || order.length === 0) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(25);

    try {
      const buf = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await rearrangePdfPages(buf, order);
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-reordered.pdf`,
        outputPageCount: res.outputPageCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rearrange PDF pages.');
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
        hint="Move pages up or down, reverse the whole document, or type a custom order"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="rearrange-manual-order"
                className="block text-xs font-semibold text-slate-700"
              >
                Manual page order (1 to {totalPages})
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="rearrange-manual-order"
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="e.g. 3, 1, 2"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={handleApplyManualOrder}
                  className="shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Apply Order
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleReverseAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                Reverse All
              </button>
              <button
                type="button"
                onClick={handleResetOrder}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-100">
              {order.map((origPage, idx) => (
                <li
                  key={`${idx}-${origPage}`}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50/70"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-6 w-7 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-semibold text-slate-600">
                      #{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      Page {origPage}
                    </span>
                    {origPage !== idx + 1 && (
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                        moved from {origPage}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label={`Move Page ${origPage} up`}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === order.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label={`Move Page ${origPage} down`}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing || order.length === 0}
              onClick={handleSave}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Saving Order...' : 'Save Reordered PDF'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Rebuilding page order locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Saved ${output.outputPageCount} ${
            output.outputPageCount === 1 ? 'page' : 'pages'
          } in your custom order.`}
          buttonText="Download Reordered PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default RearrangePdf;
