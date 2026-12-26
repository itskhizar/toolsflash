import React, { useState } from 'react';
import { Minimize2, FileText } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  compressPdfInBrowser,
  type CompressPdfResult,
  type PdfCompressionPreset,
} from './logic';

export const CompressPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<PdfCompressionPreset>('balanced');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; meta: CompressPdfResult } | null>(
    null
  );

  const handleFile = (files: File[]) => {
    const first = files[0];
    if (!first) return;
    setFile(first);
    setResult(null);
    setError(null);
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgress(5);
    setStatusLabel('Starting compression...');
    try {
      const meta = await compressPdfInBrowser(file, preset, (pct, lbl) => {
        setProgress(pct);
        setStatusLabel(lbl);
      });
      const blob = new Blob([new Uint8Array(meta.bytes)], { type: 'application/pdf' });
      const filename = `${sanitizeFilename(file.name, 'document')}-compressed.pdf`;
      setResult({ blob, filename, meta });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compress this PDF.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        onFiles={handleFile}
        title="Drop a PDF file here to compress"
        subtitle="Supports scanned PDFs, reports, and photo decks — 100% browser-side"
      />

      {file && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText className="h-5 w-5 shrink-0 text-blue-600" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
                <p className="font-mono text-xs text-slate-500">Original: {formatBytes(file.size)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setResult(null);
              }}
              className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-red-600"
            >
              Change file
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {(
              [
                {
                  id: 'lossless',
                  title: 'Lossless Structure',
                  desc: 'Keeps selectable text crisp; strips unused PDF objects.',
                },
                {
                  id: 'balanced',
                  title: 'Balanced (Recommended)',
                  desc: 'Best balance of clarity & size for scans and photos.',
                },
                {
                  id: 'extreme',
                  title: 'Maximum Compression',
                  desc: 'Smallest file size for strict email & portal limits.',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPreset(opt.id);
                  setResult(null);
                }}
                className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                  preset === opt.id
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">{opt.title}</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.desc}</p>
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleCompress}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Minimize2 className="h-4 w-4" />
            {processing ? 'Compressing...' : 'Compress PDF'}
          </button>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label={statusLabel} />}
      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={
            result.meta.compressedSize < result.meta.originalSize
              ? `Reduced ${formatBytes(result.meta.originalSize)} → ${formatBytes(result.meta.compressedSize)} (${result.meta.savedPercent}% smaller across ${result.meta.pageCount} pages).`
              : `Optimized ${result.meta.pageCount} pages (${formatBytes(result.meta.compressedSize)}). Tip: try Lossless Structure for text-only PDFs.`
          }
          buttonText="Download Compressed PDF"
          onDownload={() => downloadBlob(result.blob, result.filename)}
          onReset={() => {
            setFile(null);
            setResult(null);
          }}
        />
      )}
    </div>
  );
};

export default CompressPdf;
