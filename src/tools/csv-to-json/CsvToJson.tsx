import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes } from '@/lib/download';
import {
  convertCsvToJson,
  type CsvDelimiterOption,
  type CsvToJsonResult,
  type JsonIndentOption,
} from './logic';

const SAMPLE_CSV = `id,name,role,active,score
1,Ada Lovelace,Engineer,true,98.5
2,"Grace Hopper, PhD",Architect,true,99.2
3,Alan Turing,Researcher,false,97.0`;

function formatDelimiterLabel(delim: string): string {
  if (delim === '\t') return 'Tab (\\t)';
  if (delim === ',') return 'Comma (,)';
  if (delim === ';') return 'Semicolon (;)';
  if (delim === '|') return 'Pipe (|)';
  return delim;
}

export const CsvToJson: React.FC = () => {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [delimiter, setDelimiter] = useState<CsvDelimiterOption>('auto');
  const [hasHeader, setHasHeader] = useState(true);
  const [dynamicTyping, setDynamicTyping] = useState(true);
  const [indent, setIndent] = useState<JsonIndentOption>(2);
  const [result, setResult] = useState<CsvToJsonResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!csvText.trim()) {
      setResult(null);
      setError(null);
      return;
    }

    convertCsvToJson(csvText, { delimiter, hasHeader, dynamicTyping, indent })
      .then((res) => {
        if (!cancelled) {
          setResult(res);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setResult(null);
          setError(err instanceof Error ? err.message : 'Failed to parse CSV input.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [csvText, delimiter, hasHeader, dynamicTyping, indent]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const text = await file.text();
      setCsvText(text);
    } catch {
      setError('Could not read the selected CSV file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopy = async () => {
    if (!result?.output) return;
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!result?.output) return;
    downloadBlob(
      new Blob([result.output], { type: 'application/json;charset=utf-8' }),
      'converted.json'
    );
  };

  return (
    <div className="space-y-5">
      {/* Options Bar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="csv-delim" className="text-xs font-semibold text-slate-700">
                Delimiter:
              </label>
              <select
                id="csv-delim"
                value={delimiter}
                onChange={(e) => setDelimiter(e.target.value as CsvDelimiterOption)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="auto">Auto-detect</option>
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value={'\t'}>Tab (\t)</option>
                <option value="|">Pipe (|)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="csv-indent" className="text-xs font-semibold text-slate-700">
                Indent:
              </label>
              <select
                id="csv-indent"
                value={indent}
                onChange={(e) => setIndent(Number(e.target.value) as JsonIndentOption)}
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
              accept=".csv,.tsv,.txt,text/csv,text/plain"
              onChange={handleFileUpload}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload .csv
            </button>
            <button
              type="button"
              onClick={() => setCsvText(SAMPLE_CSV)}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
            >
              Sample
            </button>
            <button
              type="button"
              disabled={!csvText}
              onClick={() => setCsvText('')}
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
              checked={hasHeader}
              onChange={(e) => setHasHeader(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            First row is header (output objects)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={dynamicTyping}
              onChange={(e) => setDynamicTyping(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Infer numbers &amp; booleans
          </label>
        </div>
      </div>

      {/* Input & Output Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="csv-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
            CSV Input
          </label>
          <textarea
            id="csv-input"
            rows={13}
            spellCheck={false}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="Paste CSV rows here or upload a .csv file..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="json-output" className="text-xs font-semibold text-slate-700">
              JSON Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result?.output}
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
                disabled={!result?.output}
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .json
              </button>
            </div>
          </div>
          <textarea
            id="json-output"
            rows={13}
            readOnly
            spellCheck={false}
            value={result?.output ?? ''}
            placeholder="Converted JSON appears here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900"
          />
        </div>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {result && !error && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <span>{result.rowCount.toLocaleString()} rows</span>
            <span className="font-mono">{result.columnCount} columns</span>
            <span className="font-mono">
              Delimiter: {formatDelimiterLabel(result.detectedDelimiter)}
            </span>
            <span className="font-mono">
              Size: {formatBytes(new TextEncoder().encode(result.output).length)}
            </span>
          </div>

          {result.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
              <p className="font-semibold">Parser notes ({result.warnings.length}):</p>
              <ul className="mt-1 list-disc pl-4">
                {result.warnings.slice(0, 5).map((warn, idx) => (
                  <li key={idx}>{warn}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CsvToJson;
