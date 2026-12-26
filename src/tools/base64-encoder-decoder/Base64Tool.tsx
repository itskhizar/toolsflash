import React, { useState } from 'react';
import { Copy, Check, ArrowRightLeft } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { decodeBase64Utf8, encodeBase64Utf8 } from './logic';

export const Base64Tool: React.FC = () => {
  const [tab, setTab] = useState<'text' | 'file'>('text');
  const [input, setInput] = useState('ToolsFlash — 100% client-side!');
  const [output, setOutput] = useState('');
  const [urlSafe, setUrlSafe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [fileDataUri, setFileDataUri] = useState('');
  const [fileRawBase64, setFileRawBase64] = useState('');

  const handleEncode = () => {
    setError(null);
    try {
      setOutput(encodeBase64Utf8(input, urlSafe));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encoding failed.');
    }
  };

  const handleDecode = () => {
    setError(null);
    try {
      setOutput(decodeBase64Utf8(input));
    } catch {
      setError('Invalid Base64 string. Make sure there are no corrupt characters.');
    }
  };

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const uri = String(reader.result || '');
      setFileDataUri(uri);
      setFileRawBase64(uri.includes(',') ? uri.split(',')[1] : uri);
    };
    reader.onerror = () => setError('Could not read file.');
    reader.readAsDataURL(f);
  };

  const copyText = async (val: string) => {
    if (!val) return;
    await navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('text')}
          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'text'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          Text Encode / Decode
        </button>
        <button
          type="button"
          onClick={() => setTab('file')}
          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'file'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          File / Image to Base64
        </button>
      </div>

      {tab === 'text' ? (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Input</label>
            <textarea
              rows={5}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste plain text or a Base64 string..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleEncode}
                className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Encode to Base64
              </button>
              <button
                type="button"
                onClick={handleDecode}
                className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Decode Base64
              </button>
              <button
                type="button"
                disabled={!output}
                onClick={() => {
                  setInput(output);
                  setOutput('');
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                Move to Input
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => setUrlSafe(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              URL-Safe (RFC 4648)
            </label>
          </div>

          <ErrorMessage message={error} onDismiss={() => setError(null)} />

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Output</label>
              <button
                type="button"
                disabled={!output}
                onClick={() => copyText(output)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Output'}
              </button>
            </div>
            <textarea
              rows={5}
              readOnly
              value={output}
              placeholder="Result appears here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Dropzone
            accept="*/*"
            multiple={false}
            onFiles={handleFile}
            title="Drop any image or file to convert into Base64"
            subtitle="Generates both raw Base64 and ready-to-paste HTML/CSS Data URI"
          />

          {fileDataUri && (
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="text-xs font-semibold text-slate-700">Data URI (HTML / CSS)</span>
                  <button
                    type="button"
                    onClick={() => copyText(fileDataUri)}
                    className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Copy Data URI
                  </button>
                </div>
                <textarea
                  rows={4}
                  readOnly
                  value={fileDataUri}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px]"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <span className="text-xs font-semibold text-slate-700">Raw Base64 Payload</span>
                  <button
                    type="button"
                    onClick={() => copyText(fileRawBase64)}
                    className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Copy Raw Base64
                  </button>
                </div>
                <textarea
                  rows={4}
                  readOnly
                  value={fileRawBase64}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px]"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Base64Tool;
