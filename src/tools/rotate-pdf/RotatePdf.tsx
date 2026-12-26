import React, { useState } from 'react';
import { RotateCw, RotateCcw, RefreshCw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { FileList, type FileListItem } from '@/components/tool-ui/FileList';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  getRotatePdfPageCount,
  rotatePdfBytes,
  type RotationDegrees,
} from './logic';

interface OutputState {
  blob: Blob;
  filename: string;
  rotatedCount: number;
  totalPages: number;
}

const ANGLE_OPTIONS: Array<{
  value: RotationDegrees;
  label: string;
  sublabel: string;
}> = [
  { value: 90, label: '90° Clockwise', sublabel: 'Turn right' },
  { value: -90, label: '90° Counter-Clockwise', sublabel: 'Turn left' },
  { value: 180, label: '180° Flip', sublabel: 'Upside down' },
];

export const RotatePdf: React.FC = () => {
  const [fileItem, setFileItem] = useState<FileListItem | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [angle, setAngle] = useState<RotationDegrees>(90);
  const [scope, setScope] = useState<'all' | 'custom'>('all');
  const [pageRange, setPageRange] = useState('1');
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
      const pages = await getRotatePdfPageCount(buf);
      setTotalPages(pages);
      setPageRange(pages > 1 ? `1-${Math.min(pages, 3)}` : '1');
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

  const handleRotate = async () => {
    if (!fileItem) return;
    setError(null);
    setOutput(null);
    setIsProcessing(true);
    setProgress(25);

    try {
      const buffer = await fileItem.file.arrayBuffer();
      setProgress(55);
      const selection = scope === 'all' ? 'all' : pageRange;
      const result = await rotatePdfBytes(buffer, angle, selection);
      setProgress(100);

      const blob = new Blob([new Uint8Array(result.bytes)], { type: 'application/pdf' });
      const base = sanitizeFilename(fileItem.file.name, 'document');
      const suffix = angle === -90 ? 'ccw90' : `rot${angle}`;
      setOutput({
        blob,
        filename: `${base}-${suffix}.pdf`,
        rotatedCount: result.rotatedCount,
        totalPages: result.totalPages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rotate PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const angleLabel =
    angle === 90 ? '90° clockwise' : angle === -90 ? '90° counter-clockwise' : '180°';

  return (
    <div>
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        disabled={isProcessing}
        label="Drop a PDF file here or click to browse"
        hint="Permanently rotate all pages or selected page ranges locally in your browser"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {fileItem && <FileList items={[fileItem]} onRemove={handleReset} />}

      {fileItem && totalPages > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Rotation angle</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {ANGLE_OPTIONS.map((opt) => {
                const Icon =
                  opt.value === 90
                    ? RotateCw
                    : opt.value === -90
                      ? RotateCcw
                      : RefreshCw;
                const active = angle === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setAngle(opt.value);
                      setOutput(null);
                    }}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                      <p className="text-xs text-slate-500">{opt.sublabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700">Pages to rotate</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  setOutput(null);
                }}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                  scope === 'all'
                    ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">All Pages (1–{totalPages})</p>
                <p className="text-xs text-slate-500">Rotate every page in the document</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setScope('custom');
                  setOutput(null);
                }}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                  scope === 'custom'
                    ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">Custom Page Range</p>
                <p className="text-xs text-slate-500">Pick specific pages like 1-3, 5</p>
              </button>
            </div>

            {scope === 'custom' && (
              <div className="mt-3">
                <label
                  htmlFor="rotate-page-range"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Page numbers or ranges (1 to {totalPages})
                </label>
                <input
                  id="rotate-page-range"
                  type="text"
                  value={pageRange}
                  onChange={(e) => {
                    setPageRange(e.target.value);
                    setOutput(null);
                  }}
                  placeholder={`e.g. 1-${Math.min(3, totalPages)}, ${totalPages}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Separate entries with commas and use hyphens for ranges (e.g., <code>1-3, 5</code>).
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleRotate}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Rotating...' : 'Rotate PDF'}
            </button>
          </div>
        </div>
      )}

      {isProcessing && <ProgressBar progress={progress} label="Updating page rotation locally..." />}

      {output && (
        <DownloadButton
          filename={output.filename}
          sizeBytes={output.blob.size}
          summary={`Rotated ${output.rotatedCount} of ${output.totalPages} ${
            output.totalPages === 1 ? 'page' : 'pages'
          } by ${angleLabel}.`}
          buttonText="Download Rotated PDF"
          onDownload={() => downloadBlob(output.blob, output.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default RotatePdf;
