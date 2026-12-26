import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob } from '@/lib/download';
import { xmlToCsv, type CsvDelimiter } from './logic';

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<orders>
  <order id="ORD-1001" status="shipped">
    <customer>
      <name>Ada Lovelace</name>
      <city>London</city>
    </customer>
    <total currency="USD">149.50</total>
  </order>
  <order id="ORD-1002" status="pending">
    <customer>
      <name>Grace Hopper</name>
      <city>New York, NY</city>
    </customer>
    <total currency="USD">289.00</total>
  </order>
</orders>`;

export const XmlToCsv: React.FC = () => {
  const [xmlText, setXmlText] = useState(SAMPLE_XML);
  const [delimiter, setDelimiter] = useState<CsvDelimiter>(',');
  const [recordTag, setRecordTag] = useState('');
  const [includeAttributes, setIncludeAttributes] = useState(true);
  const [includeHeader, setIncludeHeader] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const computed = useMemo(() => {
    if (!xmlText.trim()) {
      return { data: null, error: null as string | null };
    }
    try {
      return {
        data: xmlToCsv(xmlText, {
          delimiter,
          includeAttributes,
          includeHeader,
          recordTag: recordTag || undefined,
        }),
        error: null as string | null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to parse XML into CSV.',
      };
    }
  }, [xmlText, delimiter, includeAttributes, includeHeader, recordTag]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      setXmlText(await file.text());
      setRecordTag('');
    } catch {
      setUploadError('Could not read the selected XML file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopy = async () => {
    if (!computed.data?.csv) return;
    await navigator.clipboard.writeText(computed.data.csv);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!computed.data?.csv) return;
    downloadBlob(
      new Blob([computed.data.csv], { type: 'text/csv;charset=utf-8' }),
      'converted.csv'
    );
  };

  const previewRows = computed.data ? computed.data.rows.slice(0, 50) : [];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label htmlFor="x2c-delim" className="text-xs font-semibold text-slate-700">
                Delimiter:
              </label>
              <select
                id="x2c-delim"
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value as CsvDelimiter)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value={'\t'}>Tab (\t)</option>
                <option value="|">Pipe (|)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="x2c-tag" className="text-xs font-semibold text-slate-700">
                Record tag:
              </label>
              <select
                id="x2c-tag"
                value={recordTag || computed.data?.recordTag || ''}
                onChange={(e) => setRecordTag(e.target.value)}
                disabled={!computed.data}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-800 disabled:opacity-50"
              >
                {(computed.data?.availableTags ?? []).map((tag) => (
                  <option key={tag} value={tag}>
                    &lt;{tag}&gt;
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xml,.rss,.atom,application/xml,text/xml,text/plain"
              onChange={handleFileUpload}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload .xml
            </button>
            <button
              type="button"
              onClick={() => {
                setXmlText(SAMPLE_XML);
                setRecordTag('');
              }}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Sample
            </button>
            <button
              type="button"
              disabled={!xmlText}
              onClick={() => {
                setXmlText('');
                setRecordTag('');
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 border-t border-slate-200/80 pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={includeAttributes}
              onChange={(e) => setIncludeAttributes(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Include XML attributes (@attr)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={includeHeader}
              onChange={(e) => setIncludeHeader(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Include CSV header row
          </label>
        </div>
      </div>

      {/* Input & CSV Output */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="x2c-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
            XML Input
          </label>
          <textarea
            id="x2c-input"
            rows={12}
            spellCheck={false}
            value={xmlText}
            onChange={(e) => setXmlText(e.target.value)}
            placeholder="<items><item><name>Sample</name></item></items>"
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="x2c-output" className="text-xs font-semibold text-slate-700">
              CSV Output (RFC-4180)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!computed.data?.csv}
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                disabled={!computed.data?.csv}
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .csv
              </button>
            </div>
          </div>
          <textarea
            id="x2c-output"
            rows={12}
            readOnly
            spellCheck={false}
            value={computed.data?.csv ?? ''}
            placeholder="Flattened CSV appears here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900"
          />
        </div>
      </div>

      <ErrorMessage message={uploadError || computed.error} onDismiss={() => setUploadError(null)} />

      {/* Live Preview Table */}
      {computed.data && !computed.error && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
            <span>
              Table Preview ({computed.data.rows.length} rows &times; {computed.data.headers.length}{' '}
              columns from &lt;{computed.data.recordTag}&gt;)
            </span>
            {computed.data.rows.length > 50 && (
              <span className="text-[11px] font-normal text-slate-500">
                Showing first 50 rows (full dataset exported)
              </span>
            )}
          </div>
          <div className="max-h-72 overflow-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-slate-50 text-[11px] text-slate-600">
                <tr>
                  {computed.data.headers.map((header) => (
                    <th key={header} className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-bold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previewRows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-slate-50/70">
                    {row.map((cell, cellIdx) => (
                      <td
                        key={`${rowIdx}-${cellIdx}`}
                        className="max-w-xs truncate px-3 py-2 text-slate-800"
                        title={cell}
                      >
                        {cell || <span className="text-slate-300">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default XmlToCsv;
