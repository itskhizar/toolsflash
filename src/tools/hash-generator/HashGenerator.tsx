import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, ShieldAlert, XCircle } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { formatBytes } from '@/lib/download';
import {
  computeAllHashes,
  verifyChecksum,
  type HashAlgorithmKey,
  type HashResults,
} from './logic';

const ALGORITHMS: Array<{ key: HashAlgorithmKey; label: string; bits: number; note?: string }> = [
  { key: 'sha256', label: 'SHA-256', bits: 256 },
  { key: 'sha384', label: 'SHA-384', bits: 384 },
  { key: 'sha512', label: 'SHA-512', bits: 512 },
  { key: 'sha1', label: 'SHA-1', bits: 160, note: 'Legacy' },
  { key: 'md5', label: 'MD5', bits: 128, note: 'Legacy' },
];

export const HashGenerator: React.FC = () => {
  const [tab, setTab] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('ToolsFlash browser-side hash verification');
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number } | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [hashes, setHashes] = useState<HashResults | null>(null);
  const [uppercase, setUppercase] = useState(false);
  const [expectedHash, setExpectedHash] = useState('');
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const bytes =
      tab === 'text' ? new TextEncoder().encode(text) : fileBytes;

    if (!bytes) {
      setHashes(null);
      return;
    }

    setComputing(true);
    setError(null);
    computeAllHashes(bytes)
      .then((res) => {
        if (!cancelled) {
          setHashes(res);
          setComputing(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHashes(null);
          setComputing(false);
          setError(err instanceof Error ? err.message : 'Failed to compute hashes.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [tab, text, fileBytes]);

  const verification = useMemo(
    () => verifyChecksum(expectedHash, hashes),
    [expectedHash, hashes]
  );

  const handleFileSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      setFileMeta({ name: file.name, size: file.size });
      setFileBytes(new Uint8Array(buffer));
    } catch {
      setError('Could not read the selected file.');
    }
  };

  const formatDigest = (val: string) => (uppercase ? val.toUpperCase() : val);

  const copyValue = async (val: string, key: string) => {
    if (!val) return;
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleCopyAll = async () => {
    if (!hashes) return;
    const summary = ALGORITHMS.map(
      (alg) => `${alg.label}: ${formatDigest(hashes[alg.key])}`
    ).join('\n');
    await copyValue(summary, 'all');
  };

  return (
    <div className="space-y-5">
      {/* Mode Switch + Case Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Hash input source">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'text'}
            onClick={() => setTab('text')}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === 'text'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            UTF-8 Text
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'file'}
            onClick={() => setTab('file')}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === 'file'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Local File Checksum
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Uppercase hex
          </label>
          <button
            type="button"
            disabled={!hashes}
            onClick={handleCopyAll}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            {copiedKey === 'all' ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedKey === 'all' ? 'Copied All' : 'Copy All'}
          </button>
        </div>
      </div>

      {/* Input Area */}
      {tab === 'text' ? (
        <div>
          <label htmlFor="hash-text-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Text to Hash (UTF-8)
          </label>
          <textarea
            id="hash-text-input"
            rows={5}
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste UTF-8 text to hash immediately..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <Dropzone
            accept="*/*"
            multiple={false}
            onFiles={handleFileSelected}
            title="Drop any local file to calculate SHA-256, SHA-512 & MD5 checksums"
            subtitle="Read locally in your browser — files never leave your computer"
          />
          {fileMeta && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900">
              <span className="font-semibold">{fileMeta.name}</span>
              <span className="font-mono">{formatBytes(fileMeta.size)}</span>
            </div>
          )}
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {/* Computed Hashes */}
      <div className="space-y-2.5">
        {ALGORITHMS.map((alg) => {
          const digest = hashes ? formatDigest(hashes[alg.key]) : '';
          const isMatched = verification.matched && verification.algorithm === alg.key;
          return (
            <div
              key={alg.key}
              className={`rounded-xl border p-3.5 transition-colors ${
                isMatched
                  ? 'border-emerald-400 bg-emerald-50/80'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">{alg.label}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                    {alg.bits}-bit
                  </span>
                  {alg.note && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      {alg.note}
                    </span>
                  )}
                  {isMatched && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Matched
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!digest}
                  onClick={() => copyValue(digest, alg.key)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  {copiedKey === alg.key ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedKey === alg.key ? 'Copied' : 'Copy'}
                </button>
              </div>

              <p className="mt-2 break-all font-mono text-xs text-slate-800">
                {computing ? 'Computing...' : digest || 'Drop a file or enter text above.'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Compare / Verify Checksum */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <label htmlFor="hash-verify" className="block text-xs font-semibold text-slate-700">
          Compare / Verify Checksum
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Paste an expected SHA-256, SHA-384, SHA-512, SHA-1, or MD5 hash to verify integrity.
        </p>
        <input
          id="hash-verify"
          type="text"
          spellCheck={false}
          value={expectedHash}
          onChange={(e) => setExpectedHash(e.target.value)}
          placeholder="Paste expected checksum hex string here..."
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
        />

        {verification.hasInput && hashes && (
          <div
            role="status"
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
              verification.matched
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {verification.matched ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>
                  Exact match confirmed ({verification.algorithm?.toUpperCase()} checksum verified).
                </span>
              </>
            ) : (
              <>
                {expectedHash.trim().length < 32 ? (
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                )}
                <span>Mismatch — the pasted checksum does not match any computed digest.</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HashGenerator;
