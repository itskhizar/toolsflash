import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes } from '@/lib/download';
import { jsonToXml, type XmlIndentOption } from './logic';

const SAMPLE_JSON = `{
  "catalog": {
    "updated": "2026-12-08",
    "tools": [
      { "slug": "json-to-xml", "category": "developer", "free": true },
      { "slug": "text-diff", "category": "text", "free": true }
    ]
  }
}`;

export const JsonToXml: React.FC = () => {
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [rootName, setRootName] = useState('root');
  const [itemName, setItemName] = useState('item');
  const [indent, setIndent] = useState<XmlIndentOption>(2);
  const [includeDeclaration, setIncludeDeclaration] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const computed = useMemo(() => {
    if (!jsonText.trim()) {
      return { data: null, error: null as string | null };
    }
    try {
      return {
        data: jsonToXml(jsonText, { rootName, itemName, indent, includeDeclaration }),
        error: null as string | null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to convert JSON to XML.',
      };
    }
  }, [jsonText, rootName, itemName, indent, includeDeclaration]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      setJsonText(await file.text());
    } catch {
      setUploadError('Could not read the selected JSON file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopy = async () => {
    if (!computed.data?.xml) return;
    await navigator.clipboard.writeText(computed.data.xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!computed.data?.xml) return;
    downloadBlob(
      new Blob([computed.data.xml], { type: 'application/xml;charset=utf-8' }),
      'converted.xml'
    );
  };

  return (
    <div className="space-y-5">
      {/* Options Bar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label htmlFor="j2x-root" className="text-xs font-semibold text-slate-700">
                Root tag:
              </label>
              <input
                id="j2x-root"
                type="text"
                value={rootName}
                onChange={(e) => setRootName(e.target.value)}
                className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="j2x-item" className="text-xs font-semibold text-slate-700">
                Array item tag:
              </label>
              <input
                id="j2x-item"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="j2x-indent" className="text-xs font-semibold text-slate-700">
                Indent:
              </label>
              <select
                id="j2x-indent"
                value={indent}
                onChange={(e) => setIndent(Number(e.target.value) as XmlIndentOption)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value={2}>2 Spaces</option>
                <option value={4}>4 Spaces</option>
                <option value={0}>Minified</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json,text/plain"
              onChange={handleFileUpload}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload .json
            </button>
            <button
              type="button"
              onClick={() => setJsonText(SAMPLE_JSON)}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Sample
            </button>
            <button
              type="button"
              disabled={!jsonText}
              onClick={() => setJsonText('')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200/80 pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={includeDeclaration}
              onChange={(e) => setIncludeDeclaration(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Include XML declaration (&lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;)
          </label>
        </div>
      </div>

      {/* Editors */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="j2x-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
            JSON Input
          </label>
          <textarea
            id="j2x-input"
            rows={14}
            spellCheck={false}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='Paste JSON here, e.g. {"name": "ToolsFlash"}'
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="j2x-output" className="text-xs font-semibold text-slate-700">
              XML Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!computed.data?.xml}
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
                disabled={!computed.data?.xml}
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .xml
              </button>
            </div>
          </div>
          <textarea
            id="j2x-output"
            rows={14}
            readOnly
            spellCheck={false}
            value={computed.data?.xml ?? ''}
            placeholder="Generated XML appears here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900"
          />
        </div>
      </div>

      <ErrorMessage message={uploadError || computed.error} onDismiss={() => setUploadError(null)} />

      {computed.data && !computed.error && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <span>Valid XML generated</span>
          <span className="font-mono">{computed.data.nodeCount} elements</span>
          <span className="font-mono">
            Size: {formatBytes(new TextEncoder().encode(computed.data.xml).length)}
          </span>
        </div>
      )}
    </div>
  );
};

export default JsonToXml;
