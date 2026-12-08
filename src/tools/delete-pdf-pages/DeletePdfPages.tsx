import React, { useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  deletePdfPagesBytes,
  formatPageNumbersCompact,
  getDeletePdfPageCount,
  parsePagesToDelete,
} from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  removedCount: number;
  remainingPageCount: number;
}

export const DeletePdfPages: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setRangeError(null);
    setOutput(null);
    const file = files[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) file.');
      return;
    }

    try {
      const buf = await file.arrayBuffer();
      const pages = await getDeletePdfPageCount(buf);
      setTotalPages(pages);
      setSelectedPages([]);
      setRangeText('');
      setFileItem({
        id: `${file.name}-${Date.now()}`,
        file,
        meta: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
      });
    } catch {
      setError('Could not open this PDF. It may be corrupted or protected with an open password.');
      setFileItem(null);
      setTotalPages(0);
    }
  };

  const handleReset = () => {
    setFileItem(null);
    setTotalPages(0);
    setSelectedPages([]);
    setRangeText('');
    setRangeError(null);
    setOutput(null);
    setError(null);
    setProgress(0);
  };

  const updateSelection = (nextPages: number[]) => {
    const sorted = Array.from(new Set(nextPages)).sort((a, b) => a - b);
    setSelectedPages(sorted);
    setRangeText(formatPageNumbersCompact(sorted));
    setRangeError(null);
    setOutput(null);
  };

  const togglePage = (pageNum: number) => {
    if (selectedPages.includes(pageNum)) {
      updateSelection(selectedPages.filter((p) => p !== pageNum));
    } else {
      updateSelection([...selectedPages, pageNum]);
    }
  };

  const handleRangeChange = (value: string) => {
    setRangeText(value);
    setOutput(null);
    if (!value.trim()) {
      setSelectedPages([]);
      setRangeError(null);
      return;
    }
    try {
      const parsed = parsePagesToDelete(value, totalPages);
      setSelectedPages(parsed);
      setRangeError(null);
    } catch (err) {
      setRangeError(err instanceof Error ? err.message : 'Invalid page range.');
    }
  };

  const handleSelectParity = (parity: 'odd' | 'even') => {
    const picked: number[] = [];
    for (let p = 1; p <= totalPages; p++) {
      if (parity === 'odd' && p % 2 === 1) picked.push(p);
      if (parity === 'even' && p % 2 === 0) picked.push(p);
    }
    updateSelection(picked);
  };

  const remainingCount = Math.max(0, totalPages - selectedPages.length);
  const wouldDeleteAll = totalPages > 0 && selectedPages.length >= totalPages;

  const handleDelete = async () => {
    if (!fileItem) return;
    setError(null);
    setOutput(null);

    if (rangeError) {
      setError(rangeError);
      return;
    }
    if (selectedPages.length === 0) {
      setError('Select at least one page to delete.');
      return;
    }
    if (wouldDeleteAll) {
      setError('Cannot delete every page. Keep at least 1 page in the document.');
      return;
    }

    setIsProcessing(true);
    setProgress(25);
    try {
      const buffer = await fileItem.file.arrayBuffer();
      setProgress(60);
      const res = await deletePdfPagesBytes(buffer, selectedPages);
      setProgress(100);

      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      setOutput({
        blob,
        filename: `${base}-trimmed.pdf`,
        removedCount: res.removedCount,
        remainingPageCount: res.remainingPageCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete PDF pages.');
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedSet = new Set(selectedPages);

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Click page chips or enter page ranges to remove unwanted pages locally"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          {totalPages === 1 ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                This PDF has only 1 page. Because a valid PDF must keep at least 1 page, no pages can
                be deleted from this file.
              </span>
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="delete-pages-range"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Pages to delete (1 to {totalPages})
                </label>
                <input
                  id="delete-pages-range"
                  type="text"
                  value={rangeText}
                  onChange={(e) => handleRangeChange(e.target.value)}
                  placeholder={`e.g. 1, 3-${Math.min(5, totalPages)}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {rangeError ? (
                  <p className="mt-1 text-xs font-medium text-rose-600">{rangeError}</p>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    Type page numbers or ranges (e.g., <code>2, 4-6</code>) or click page chips below.
                  </p>
                )}
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Click pages to mark for removal
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectParity('odd')}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                    >
                      Select Odd
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectParity('even')}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                    >
                      Select Even
                    </button>
                    {selectedPages.length > 0 && (
                      <button
                        type="button"
                        onClick={() => updateSelection([])}
                        className="cursor-pointer rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const pageNum = idx + 1;
                      const marked = selectedSet.has(pageNum);
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          aria-pressed={marked}
                          onClick={() => togglePage(pageNum)}
                          className={`inline-flex min-w-[3.25rem] cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-all ${
                            marked
                              ? 'border-rose-400 bg-rose-50 text-rose-700 line-through ring-1 ring-rose-300'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {wouldDeleteAll && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>
                    Every page is currently selected for removal. Unselect at least 1 page so the
                    exported PDF is not empty.
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-slate-600">
                  Deleting <span className="font-bold text-rose-600">{selectedPages.length}</span> of{' '}
                  {totalPages} pages &middot; Keeping{' '}
                  <span className="font-bold text-emerald-700">{remainingCount}</span>{' '}
                  {remainingCount === 1 ? 'page' : 'pages'}
                </p>

                <button
                  type="button"
                  disabled={
                    isProcessing ||
                    selectedPages.length === 0 ||
                    wouldDeleteAll ||
                    Boolean(rangeError)
                  }
                  onClick={handleDelete}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {isProcessing
                    ? 'Removing Pages...'
                    : `Delete ${selectedPages.length || ''} Selected ${
                        selectedPages.length === 1 ? 'Page' : 'Pages'
                      }`}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Rebuilding trimmed PDF locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Removed ${output.removedCount} ${
            output.removedCount === 1 ? 'page' : 'pages'
          }; ${output.remainingPageCount} ${
            output.remainingPageCount === 1 ? 'page' : 'pages'
          } kept.`}
          buttonText="Download Trimmed PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default DeletePdfPages;
