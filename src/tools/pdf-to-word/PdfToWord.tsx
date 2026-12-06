import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ProgressBar } from '@/components/tool-ui/ProgressBar';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import { convertPdfToWordInBrowser, type PdfToWordResult } from './logic';

export const PdfToWord: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ filename: string; data: PdfToWordResult } | null>(null);

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setProgress(5);
    setStatus('Reading PDF...');
    try {
      const data = await convertPdfToWordInBrowser(file, (pct, lbl) => {
        setProgress(pct);
        setStatus(lbl);
      });
      const filename = `${sanitizeFilename(file.name, 'document')}.docx`;
      setResult({ filename, data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this PDF to Word.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept="application/pdf,.pdf"
        multiple={false}
        onFiles={(files) => {
          if (files[0]) {
            setFile(files[0]);
            setResult(null);
            setError(null);
          }
        }}
        title="Drop a PDF file to convert to Word (.docx)"
        subtitle="Extracts structured paragraphs locally — zero server uploads"
      />

      {file && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-5 w-5 shrink-0 text-blue-600" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
              <p className="font-mono text-xs text-slate-500">{formatBytes(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={handleConvert}
            className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {processing ? 'Converting...' : 'Convert to Word (.docx)'}
          </button>
        </div>
      )}

      {processing && <ProgressBar progress={progress} label={status} />}
      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <div className="space-y-4">
          <DownloadButton
            filename={result.filename}
            sizeBytes={result.data.blob.size}
            summary={
              result.data.wordCount > 0
                ? `Extracted ${result.data.wordCount} words across ${result.data.pageCount} page(s) into an editable .docx file.`
                : `Converted ${result.data.pageCount} page(s). Note: No selectable text was detected — for scanned PDFs try our OCR tool.`
            }
            buttonText="Download Word (.docx)"
            onDownload={() => downloadBlob(result.data.blob, result.filename)}
            onReset={() => {
              setFile(null);
              setResult(null);
            }}
          />

          {result.data.previewText && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Extracted Text Preview
              </p>
              <pre className="max-h-44 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                {result.data.previewText}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PdfToWord;
