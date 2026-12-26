import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes } from '@/lib/download';
import { xmlToJson, type XmlToJsonIndent } from './logic';

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog version="2.0">
  <!-- Browser-side XML conversion example -->
  <book id="bk101" available="true">
    <title>Clean Architecture</title>
    <author>Robert C. Martin</author>
    <price>34.99</price>
    <notes><![CDATA[Includes <diagrams> & code samples]]></notes>
  </book>
  <book id="bk102" available="false">
    <title>Designing Data-Intensive Applications</title>
    <author>Martin Kleppmann</author>
    <price>42.50</price>
  </book>
</catalog>`;

export const XmlToJson: React.FC = () => {
  const [xmlText, setXmlText] = useState(SAMPLE_XML);
  const [indent, setIndent] = useState<XmlToJsonIndent>(2);
  const [ignoreAttributes, setIgnoreAttributes] = useState(false);
  const [parsePrimitives, setParsePrimitives] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const computed = useMemo(() => {
    if (!xmlText.trim()) {
      return { data: null, error: null as string | null };
    }
    try {
      return {
        data: xmlToJson(xmlText, { indent, ignoreAttributes, parsePrimitives }),
        error: null as string | null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Invalid XML input.',
      };
    }
  }, [xmlText, indent, ignoreAttributes, parsePrimitives]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      setXmlText(await file.text());
    } catch {
      setUploadError('Could not read the selected XML file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopy = async () => {
    if (!computed.data?.json) return;
    await navigator.clipboard.writeText(computed.data.json);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!computed.data?.json) return;
    downloadBlob(
      new Blob([computed.data.json], { type: 'application/json;charset=utf-8' }),
      'converted.json'
    );
  };

  return (
    <div className="space-y-5">
      {/* Options */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <label htmlFor="x2j-indent" className="text-xs font-semibold text-slate-700">
              Indent:
            </label>
            <select
              id="x2j-indent"
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value) as XmlToJsonIndent)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
            >
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
              <option value={0}>Minified</option>
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={!ignoreAttributes}
              onChange={(e) => setIgnoreAttributes(!e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Include @attributes
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={parsePrimitives}
              onChange={(e) => setParsePrimitives(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Parse numbers &amp; booleans
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xml,.svg,.rss,.atom,application/xml,text/xml,text/plain"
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
            onClick={() => setXmlText(SAMPLE_XML)}
            className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
          >
            Sample
          </button>
          <button
            type="button"
            disabled={!xmlText}
            onClick={() => setXmlText('')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Editors */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="x2j-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
            XML Input
          </label>
          <textarea
            id="x2j-input"
            rows={15}
            spellCheck={false}
            value={xmlText}
            onChange={(e) => setXmlText(e.target.value)}
            placeholder="<root><item>Hello</item></root>"
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="x2j-output" className="text-xs font-semibold text-slate-700">
              JSON Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!computed.data?.json}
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
                disabled={!computed.data?.json}
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .json
              </button>
            </div>
          </div>
          <textarea
            id="x2j-output"
            rows={15}
            readOnly
            spellCheck={false}
            value={computed.data?.json ?? ''}
            placeholder="Converted JSON appears here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900"
          />
        </div>
      </div>

      <ErrorMessage message={uploadError || computed.error} onDismiss={() => setUploadError(null)} />

      {computed.data && !computed.error && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <span>Valid XML parsed</span>
          <span className="font-mono">{computed.data.elementCount} elements</span>
          <span className="font-mono">
            Size: {formatBytes(new TextEncoder().encode(computed.data.json).length)}
          </span>
        </div>
      )}
    </div>
  );
};

export default XmlToJson;
