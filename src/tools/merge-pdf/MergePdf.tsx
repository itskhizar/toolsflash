import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import { getPdfPageCount, mergePdfBuffers } from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  totalPages: number;
}

export const MergePdf: React.FC = () => {
  const [items, setItems] = useState<FileListItem[]>([]);
  const [outputName, setOutputName] = useState('merged-document');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setOutput(null);

    const pdfFiles = files.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );

    if (pdfFiles.length === 0) {
      setError('Please select valid PDF (.pdf) files.');
      return;
    }

    if (pdfFiles.length < files.length) {
      setError('Some non-PDF files were skipped. Only .pdf files can be merged.');
    }

    const newItems: FileListItem[] = [];
    for (const file of pdfFiles) {
      let meta = 'PDF';
      try {
        const buf = await file.arrayBuffer();
        const count = await getPdfPageCount(buf);
        meta = `${count} ${count === 1 ? 'page' : 'pages'}`;
      } catch {
        meta = 'Encrypted or unreadable PDF';
      }
      newItems.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        meta,
      });
    }

    setItems((prev) => [...prev, ...newItems]);
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    setOutput(null);
    setItems((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    setOutput(null);
    setItems((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const handleRemove = (id: string) => {
    setOutput(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setItems([]);
    setOutput(null);
    setError(null);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Please add at least 2 PDF files to merge.');
      return;
    }
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(5);

    try {
      const buffers = await Promise.all(items.map((item) => item.file.arrayBuffer()));
      const result = await mergePdfBuffers(buffers, (p) => setProgress(p));
      const blob = new Blob([new Uint8Array(result.bytes)], { type: 'application/pdf' });
      const filename = `${sanitizeFilename(outputName, 'merged-document')}.pdf`;
      setOutput({ blob, filename, totalPages: result.totalPages });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF files.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple
        disabled={isProcessing}
        label="Drop PDF files here or click to browse"
        hint="Select 2 or more PDF files. Reorder them freely before merging."
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      <FileList
        items={items}
        onMoveUp={handleMoveUp}
        onMoveDown={handleMoveDown}
        onRemove={handleRemove}
        onClearAll={handleClearAll}
      />

      {items.length > 0 && (
        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1">
            <label htmlFor="merge-output-name" className="block text-xs font-semibold text-slate-700">
              Output filename
            </label>
            <div className="mt-1.5 flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
              <input
                id="merge-output-name"
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                placeholder="merged-document"
                className="w-full rounded-l-lg px-3 py-2 text-sm text-slate-900 focus:outline-none"
              />
              <span className="border-l border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-500">
                .pdf
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={isProcessing || items.length < 2}
            onClick={handleMerge}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            {isProcessing ? 'Merging...' : `Merge ${items.length} PDFs`}
          </button>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Combining PDF pages locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Successfully combined ${items.length} files into ${output.totalPages} total pages.`}
          buttonText="Download Merged PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleClearAll}
        />
      )}
    </div>
  );
};

export default MergePdf;
