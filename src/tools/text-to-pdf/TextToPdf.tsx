import React, { useRef, useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import type { TextPdfFont, TextPdfPageSize } from './logic';

export const TextToPdf: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [font, setFont] = useState<TextPdfFont>('helvetica');
  const [fontSize, setFontSize] = useState<number>(11);
  const [pageSize, setPageSize] = useState<TextPdfPageSize>('a4');
  const [includePageNumbers, setIncludePageNumbers] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; pageCount: number } | null>(
    null
  );

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleLoadTxtFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setText(content);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setResult(null);
      setError(null);
    } catch {
      setError('Could not read the selected text file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    setError(null);
    try {
      const { textToPdfBytes } = await import('./logic');
      const { bytes, pageCount } = await textToPdfBytes(text, {
        title,
        font,
        fontSize,
        pageSize,
        includePageNumbers,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const filename = `${sanitizeFilename(title || 'text-document', 'text-document')}.pdf`;
      setResult({ blob, filename, pageCount });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF.');
    }
  };

  const handleReset = () => {
    setTitle('');
    setText('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-5">
      {/* Title + Import .txt */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="txt-pdf-title" className="block text-xs font-semibold text-slate-700">
            Document Title (optional)
          </label>
          <input
            id="txt-pdf-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setResult(null);
            }}
            placeholder="e.g. Project Meeting Notes"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Load .txt File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.log,text/plain"
            className="sr-only"
            onChange={handleLoadTxtFile}
          />
        </div>
      </div>

      {/* Textarea */}
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="txt-pdf-body" className="text-xs font-semibold text-slate-700">
            Document Text
          </label>
          <span className="text-xs text-slate-400">
            {wordCount} {wordCount === 1 ? 'word' : 'words'} &middot; {text.length} chars
          </span>
        </div>
        <textarea
          id="txt-pdf-body"
          rows={10}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setResult(null);
          }}
          placeholder="Type or paste your text here. Long text is automatically paginated across multiple pages..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-sans text-sm leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Formatting Controls */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="txt-pdf-font" className="block text-xs font-semibold text-slate-700">
            Font Family
          </label>
          <select
            id="txt-pdf-font"
            value={font}
            onChange={(e) => setFont(e.target.value as TextPdfFont)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="helvetica">Helvetica (Sans-serif)</option>
            <option value="times">Times (Serif)</option>
            <option value="courier">Courier (Monospace)</option>
          </select>
        </div>

        <div>
          <label htmlFor="txt-pdf-fontsize" className="block text-xs font-semibold text-slate-700">
            Font Size
          </label>
          <select
            id="txt-pdf-fontsize"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value={9}>9 pt (Compact)</option>
            <option value={11}>11 pt (Standard)</option>
            <option value={12}>12 pt (Readable)</option>
            <option value={14}>14 pt (Large)</option>
            <option value={16}>16 pt (Extra Large)</option>
          </select>
        </div>

        <div>
          <label htmlFor="txt-pdf-pagesize" className="block text-xs font-semibold text-slate-700">
            Page Size
          </label>
          <select
            id="txt-pdf-pagesize"
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as TextPdfPageSize)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            <option value="a4">A4 (210 &times; 297 mm)</option>
            <option value="letter">US Letter (8.5 &times; 11 in)</option>
          </select>
        </div>

        <div className="flex items-center justify-between sm:col-span-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={includePageNumbers}
              onChange={(e) => setIncludePageNumbers(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Include page numbers in footer
          </label>

          <button
            type="button"
            disabled={!text.trim() && !title.trim()}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Generate PDF
          </button>
        </div>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && (
        <DownloadButton
          filename={result.filename}
          sizeBytes={result.blob.size}
          summary={`Generated a ${result.pageCount}-page PDF document locally.`}
          buttonText="Download PDF"
          onDownload={() => downloadBlob(result.blob, result.filename)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default TextToPdf;
