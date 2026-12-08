import React, { useState } from 'react';
import { Archive, ClipboardPaste, Download, RotateCcw, Scissors, Upload } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  chunksToZipBytes,
  splitCsvText,
  type SplitCsvMode,
  type SplitCsvResult,
} from './logic';

type InputMode = 'file' | 'paste';

const ROW_PRESETS = [500, 1000, 5000];

const SAMPLE_CSV = [
  'ID,Name,City,Segment',
  ...Array.from(
    { length: 12 },
    (_, i) =>
      `${i + 1},Contact ${i + 1},${['Austin', 'Berlin', 'Toronto', 'Tokyo'][i % 4]},${i % 2 === 0 ? 'Enterprise' : 'SMB'}`
  ),
].join('\n');

export const SplitCsv: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('file');
  const [csvText, setCsvText] = useState('');
  const [baseName, setBaseName] = useState('dataset');
  const [mode, setMode] = useState<SplitCsvMode>('rows');
  const [rowsPerFile, setRowsPerFile] = useState<number>(1000);
  const [parts, setParts] = useState<number>(3);
  const [repeatHeader, setRepeatHeader] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SplitCsvResult | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setResult(null);
    const file = files[0];
    if (!file) return;

    try {
      const text = await file.text();
      if (!text.trim()) {
        setError('The selected CSV file is empty.');
        return;
      }
      setCsvText(text);
      setBaseName(sanitizeFilename(file.name, 'dataset'));
    } catch {
      setError('Could not read this file as UTF-8 text.');
    }
  };

  const handleReset = () => {
    setCsvText('');
    setBaseName('dataset');
    setResult(null);
    setError(null);
  };

  const handleSplit = async () => {
    if (!csvText.trim()) {
      setError('Upload a CSV file or paste CSV data first.');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const splitRes = await splitCsvText(csvText, {
        mode,
        rowsPerFile,
        parts,
        repeatHeader,
        baseName,
      });
      setResult(splitRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split CSV file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadChunk = (filename: string, chunkText: string) => {
    const bytes = new TextEncoder().encode(chunkText);
    const blob = new Blob([new Uint8Array(bytes)], { type: 'text/csv;charset=utf-8' });
    downloadBlob(blob, filename);
  };

  const handleDownloadAllZip = async () => {
    if (!result) return;
    setError(null);
    setIsZipping(true);
    try {
      const zipBytes = await chunksToZipBytes(result.chunks);
      const blob = new Blob([new Uint8Array(zipBytes)], { type: 'application/zip' });
      downloadBlob(blob, `${sanitizeFilename(baseName, 'dataset')}-split-csv.zip`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to package ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setInputMode('file')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              inputMode === 'file'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload CSV File
          </button>
          <button
            type="button"
            onClick={() => setInputMode('paste')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              inputMode === 'paste'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            Paste CSV Text
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setInputMode('paste');
            setCsvText(SAMPLE_CSV);
            setBaseName('sample-contacts');
            setMode('rows');
            setRowsPerFile(5);
            setResult(null);
            setError(null);
          }}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          Load sample CSV (12 rows)
        </button>
      </div>

      {inputMode === 'file' ? (
        <Dropzone
          accept=".csv,.tsv,.txt,text/csv"
          multiple={false}
          disabled={isProcessing}
          label="Drop a .csv file here or click to browse"
          hint="Splits safely on CSV record boundaries right in your browser — zero uploads"
          onFilesSelected={handleFilesSelected}
        />
      ) : (
        <div>
          <label htmlFor="split-csv-paste" className="block text-xs font-semibold text-slate-700">
            Paste CSV data
          </label>
          <textarea
            id="split-csv-paste"
            rows={7}
            value={csvText}
            onChange={(e) => {
              setCsvText(e.target.value);
              setResult(null);
            }}
            placeholder="ID,Name,Email&#10;1,Alex,alex@example.com&#10;2,Jordan,jordan@example.com"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {csvText.trim() && (
        <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('rows');
                setResult(null);
              }}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                mode === 'rows'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">By Max Rows per File</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Ideal for strict CRM &amp; uploader row caps (e.g. 500, 1,000, 5,000)
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('parts');
                setResult(null);
              }}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                mode === 'parts'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Into N Equal Parts</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Divide rows evenly across a fixed number of CSV files
              </p>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {mode === 'rows' ? (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="split-rows-per-file" className="text-xs font-semibold text-slate-700">
                    Max Data Rows per File
                  </label>
                  <div className="flex gap-1">
                    {ROW_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setRowsPerFile(preset)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          rowsPerFile === preset
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {preset.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="split-rows-per-file"
                  type="number"
                  min={1}
                  step={1}
                  value={rowsPerFile}
                  onChange={(e) => setRowsPerFile(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="split-csv-parts" className="block text-xs font-semibold text-slate-700">
                  Number of Equal Parts
                </label>
                <input
                  id="split-csv-parts"
                  type="number"
                  min={2}
                  max={500}
                  step={1}
                  value={parts}
                  onChange={(e) => setParts(Math.max(2, Number(e.target.value) || 2))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={repeatHeader}
                  onChange={(e) => setRepeatHeader(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>
                  <strong className="block text-slate-900">Repeat header row in every file</strong>
                  Keeps column names on line 1 of every split chunk
                </span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Clear input
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={handleSplit}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" aria-hidden="true" />
              {isProcessing ? 'Splitting...' : 'Split CSV'}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Split complete — {result.chunks.length}{' '}
                {result.chunks.length === 1 ? 'chunk' : 'chunks'} ready
              </p>
              <p className="text-xs text-emerald-800">
                {result.totalDataRows.toLocaleString()} total data rows
                {result.hasHeader ? ' (header row repeated in every chunk)' : ' (no header row)'}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isZipping}
                onClick={handleDownloadAllZip}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                {isZipping ? 'Creating ZIP...' : 'Download All as ZIP'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Start Over
              </button>
            </div>
          </div>

          <ul className="max-h-72 divide-y divide-emerald-100 overflow-y-auto rounded-xl border border-emerald-200 bg-white">
            {result.chunks.map((chunk) => (
              <li
                key={chunk.filename}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium text-slate-900">
                    {chunk.filename}
                  </p>
                  <p className="text-xs text-slate-500">
                    {chunk.dataRowCount.toLocaleString()} data rows &middot;{' '}
                    {formatBytes(chunk.sizeBytes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadChunk(chunk.filename, chunk.csvText)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SplitCsv;
