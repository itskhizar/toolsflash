import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy, Plus, Trash2 } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import {
  buildUrlFromParams,
  decodeUrlText,
  encodeUrlText,
  parseQueryParams,
  type QueryParamRow,
  type UrlEncodeMode,
} from './logic';

const SAMPLE_URL = 'https://toolsflash.org/search?q=hello%20world&tag=dev%20tools&page=2#results';

export const UrlEncoderDecoder: React.FC = () => {
  const [tab, setTab] = useState<'encode' | 'decode'>('encode');
  const [mode, setMode] = useState<UrlEncodeMode>('component');
  const [input, setInput] = useState('https://toolsflash.org/search?q=hello world & free=100%');
  const [copiedMain, setCopiedMain] = useState(false);

  // Query parser state
  const [rawQueryUrl, setRawQueryUrl] = useState(SAMPLE_URL);
  const initialParsed = useMemo(() => parseQueryParams(SAMPLE_URL), []);
  const [baseUrl, setBaseUrl] = useState(initialParsed.baseUrl);
  const [urlHash, setUrlHash] = useState(initialParsed.hash);
  const [paramRows, setParamRows] = useState<QueryParamRow[]>(initialParsed.params);
  const [copiedRebuilt, setCopiedRebuilt] = useState(false);

  const transformState = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      const output =
        tab === 'encode' ? encodeUrlText(input, mode) : decodeUrlText(input, mode);
      return { output, error: null as string | null };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'URL transformation failed.',
      };
    }
  }, [input, tab, mode]);

  const rebuiltUrl = useMemo(
    () => buildUrlFromParams(baseUrl, paramRows, urlHash),
    [baseUrl, paramRows, urlHash]
  );

  const handleParseUrlChange = (value: string) => {
    setRawQueryUrl(value);
    const parsed = parseQueryParams(value);
    setBaseUrl(parsed.baseUrl);
    setUrlHash(parsed.hash);
    setParamRows(parsed.params);
  };

  const updateParamRow = (id: string, field: 'key' | 'value', val: string) => {
    setParamRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: val } : row)));
  };

  const addParamRow = () => {
    setParamRows((prev) => [
      ...prev,
      { id: `qp-${Date.now()}-${prev.length}`, key: '', value: '' },
    ]);
  };

  const removeParamRow = (id: string) => {
    setParamRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleMoveToInput = () => {
    if (!transformState.output) return;
    setInput(transformState.output);
    setTab((prev) => (prev === 'encode' ? 'decode' : 'encode'));
  };

  const handleCopyMain = async () => {
    if (!transformState.output) return;
    await navigator.clipboard.writeText(transformState.output);
    setCopiedMain(true);
    setTimeout(() => setCopiedMain(false), 1500);
  };

  const handleCopyRebuilt = async () => {
    if (!rebuiltUrl) return;
    await navigator.clipboard.writeText(rebuiltUrl);
    setCopiedRebuilt(true);
    setTimeout(() => setCopiedRebuilt(false), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Encoder / Decoder Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2" role="tablist" aria-label="URL encode or decode">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'encode'}
              onClick={() => setTab('encode')}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === 'encode'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Encode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'decode'}
              onClick={() => setTab('decode')}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === 'decode'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Decode
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Mode:</span>
            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setMode('component')}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  mode === 'component'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab === 'encode' ? 'encodeURIComponent' : 'decodeURIComponent'}
              </button>
              <button
                type="button"
                onClick={() => setMode('uri')}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  mode === 'uri'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab === 'encode' ? 'encodeURI' : 'decodeURI'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="url-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              {tab === 'encode' ? 'Plain Text or URL Input' : 'Percent-Encoded Input'}
            </label>
            <textarea
              id="url-input"
              rows={5}
              spellCheck={false}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                tab === 'encode'
                  ? 'Paste text or a URL to encode...'
                  : 'Paste a %20-encoded URL string to decode...'
              }
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="url-output" className="text-xs font-semibold text-slate-700">
                {tab === 'encode' ? 'Encoded Output' : 'Decoded Output'}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!transformState.output}
                  onClick={handleMoveToInput}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 disabled:opacity-40"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Swap
                </button>
                <button
                  type="button"
                  disabled={!transformState.output}
                  onClick={handleCopyMain}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline disabled:opacity-40"
                >
                  {copiedMain ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedMain ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
            <textarea
              id="url-output"
              rows={5}
              readOnly
              spellCheck={false}
              value={transformState.output}
              placeholder="Result appears live here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-900"
            />
          </div>
        </div>

        <ErrorMessage message={transformState.error} />
      </div>

      {/* Live Query Parameter Parser */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">URL Query Parameter Parser</h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Paste a full URL or query string to break parameters into editable key-value rows.
          </p>
        </div>

        <div>
          <label htmlFor="qp-source" className="mb-1 block text-xs font-semibold text-slate-700">
            Source URL or Query String
          </label>
          <input
            id="qp-source"
            type="text"
            spellCheck={false}
            value={rawQueryUrl}
            onChange={(e) => handleParseUrlChange(e.target.value)}
            placeholder="https://example.com/path?a=1&b=hello%20world"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-xs font-semibold text-slate-700">
              Parameters ({paramRows.length})
            </span>
            <button
              type="button"
              onClick={addParamRow}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Param
            </button>
          </div>

          {paramRows.length === 0 ? (
            <p className="px-4 py-5 text-center text-xs text-slate-500">
              No query parameters detected. Paste a URL containing ?key=value or click Add Param.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 p-2">
              {paramRows.map((row, idx) => (
                <div key={row.id} className="grid grid-cols-1 gap-2 py-2 sm:grid-cols-11">
                  <input
                    aria-label={`Parameter ${idx + 1} key`}
                    type="text"
                    spellCheck={false}
                    value={row.key}
                    onChange={(e) => updateParamRow(row.id, 'key', e.target.value)}
                    placeholder="key"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 sm:col-span-4"
                  />
                  <input
                    aria-label={`Parameter ${idx + 1} value`}
                    type="text"
                    spellCheck={false}
                    value={row.value}
                    onChange={(e) => updateParamRow(row.id, 'value', e.target.value)}
                    placeholder="value"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 sm:col-span-6"
                  />
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeParamRow(row.id)}
                      aria-label={`Remove parameter ${row.key || idx + 1}`}
                      className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Rebuilt Encoded URL</span>
            <button
              type="button"
              disabled={!rebuiltUrl}
              onClick={handleCopyRebuilt}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline disabled:opacity-40"
            >
              {copiedRebuilt ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copiedRebuilt ? 'Copied URL' : 'Copy URL'}
            </button>
          </div>
          <div className="break-all rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800">
            {rebuiltUrl || '(empty)'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrlEncoderDecoder;
