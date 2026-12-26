import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import type { TextPdfFont, TextPdfPageSize } from '@/tools/text-to-pdf/logic';
import { convertDocxBufferToPdf } from './logic';

export const WordToPdf: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [font, setFont] = useState<TextPdfFont>('helvetica');
  const [pageSize, setPageSize] = useState<TextPdfPageSize>('letter');
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    pageCount: number;
    wordCount: number;
  } | null>(null);

  const handleConvert = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const title = file.name.replace(/\.docx$/i, '');
      const res = await convertDocxBufferToPdf(buf, title, {
        font,
        fontSize: 11,
        pageSize,
        includePageNumbers,
      });
      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const filename = `${sanitizeFilename(file.name, 'document')}.pdf`;
      setResult({ blob, filename, pageCount: res.pageCount, wordCount: res.wordCount });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this Word file.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <Dropzone
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        multiple={false}
        onFiles={(files) => {
          if (files[0]) {
            setFile(files[0]);
            setResult(null);
            setError(null);
          }
        }}
        title="Drop a Microsoft Word (.docx) file here"
        subtitle="Converts cleanly into a paginated PDF right in your browser"
      />

      {file && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{file.name}</p>
              <p className="font-mono text-xs text-slate-500">{formatBytes(file.size)}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Page Size</label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as TextPdfPageSize)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="letter">US Letter (8.5 &times; 11 in)</option>
                <option value="a4">A4 (210 &times; 297 mm)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Font Style</label>
              <select
                value={font}
                onChange={(e) => setFont(e.target.value as TextPdfFont)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="helvetica">Helvetica (Sans-serif)</option>
                <option value="times">Times (Serif)</option>
                <option value="courier">Courier (Monospace)</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                disabled={processing}
                onClick={handleConvert}
                className="w-full cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {processing ? 'Converting...' : 'Convert to PDF'}
              </button>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={includePageNumbers}
              onChange={(e) => setIncludePageNumbers(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-blue-600"
            />
            Include page numbers in footer
          </label>
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Converted ${result.wordCount} words into a ${result.pageCount}-page PDF locally.`}
          buttonText="Download PDF"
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

export default WordToPdf;
