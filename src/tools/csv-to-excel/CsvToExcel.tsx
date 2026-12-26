import React, { useEffect, useState } from 'react';
import { ClipboardPaste, FileSpreadsheet, Upload } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { DownloadButton } from '@/components/tool-ui/DownloadButton';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, sanitizeFilename } from '@/lib/download';
import {
  csvTextToXlsxBytes,
  parseCsvPreview,
  XLSX_MIME,
  type CsvDelimiter,
  type CsvPreviewResult,
} from './logic';

type InputMode = 'file' | 'paste';

interface ExcelOutput {
  blob: Blob;
  filename: string;
  rowCount: number;
  colCount: number;
  sheetName: string;
}

const SAMPLE_CSV = `Order ID,Customer,Region,Plan,Amount USD
1041,Maya Lin,North America,Annual Pro,240
1042,Lucas Weber,Europe,Team Seat,580
1043,Priya Patel,Asia-Pacific,Starter,96
1044,Diego Morales,Latin America,Annual Pro,240`;

function describeDelimiter(delim: string): string {
  if (delim === '\t') return 'Tab (\\t)';
  if (delim === ';') return 'Semicolon (;)';
  if (delim === ',') return 'Comma (,)';
  return `"${delim}"`;
}

export const CsvToExcel: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('file');
  const [csvText, setCsvText] = useState('');
  const [sourceFilename, setSourceFilename] = useState('spreadsheet');
  const [delimiter, setDelimiter] = useState<CsvDelimiter>('auto');
  const [sheetName, setSheetName] = useState('Sheet1');
  const [preview, setPreview] = useState<CsvPreviewResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<ExcelOutput | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!csvText.trim()) {
      setPreview(null);
      return;
    }

    parseCsvPreview(csvText, delimiter, 10)
      .then((res) => {
        if (!cancelled) setPreview(res);
      })
      .catch(() => {
        if (!cancelled) setPreview(null);
      });

    return () => {
      cancelled = true;
    };
  }, [csvText, delimiter]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setOutput(null);
    const file = files[0];
    if (!file) return;

    try {
      const text = await file.text();
      if (!text.trim()) {
        setError('The selected CSV file is empty.');
        return;
      }
      setCsvText(text);
      const base = sanitizeFilename(file.name, 'spreadsheet');
      setSourceFilename(base);
      setSheetName(base.slice(0, 31) || 'Sheet1');
    } catch {
      setError('Could not read this file as UTF-8 text.');
    }
  };

  const handleReset = () => {
    setCsvText('');
    setSourceFilename('spreadsheet');
    setSheetName('Sheet1');
    setPreview(null);
    setOutput(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (!csvText.trim()) {
      setError('Upload a CSV file or paste CSV data first.');
      return;
    }
    setError(null);
    setIsProcessing(true);

    try {
      const result = await csvTextToXlsxBytes(csvText, { sheetName, delimiter });
      const blob = new Blob([new Uint8Array(result.bytes)], { type: XLSX_MIME });
      const filename = `${sanitizeFilename(sourceFilename, 'spreadsheet')}.xlsx`;
      setOutput({
        blob,
        filename,
        rowCount: result.rowCount,
        colCount: result.colCount,
        sheetName: result.sheetName,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert CSV to Excel.');
    } finally {
      setIsProcessing(false);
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
            setSourceFilename('sample-orders');
            setSheetName('Orders');
            setOutput(null);
            setError(null);
          }}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          Load sample CSV
        </button>
      </div>

      {inputMode === 'file' ? (
        <Dropzone
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values"
          multiple={false}
          disabled={isProcessing}
          label="Drop a .csv or .tsv file here or click to browse"
          hint="Auto-detects comma, semicolon, or tab delimiters — processed 100% locally"
          onFilesSelected={handleFilesSelected}
        />
      ) : (
        <div>
          <label htmlFor="csv-paste-input" className="block text-xs font-semibold text-slate-700">
            Paste raw CSV / TSV data
          </label>
          <textarea
            id="csv-paste-input"
            rows={7}
            value={csvText}
            onChange={(e) => {
              setCsvText(e.target.value);
              setOutput(null);
            }}
            placeholder="Name,Email,Department&#10;Alex Rivera,alex@example.com,Operations"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      )}

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {csvText.trim() && (
        <div className="mt-5 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="csv-delimiter" className="block text-xs font-semibold text-slate-700">
                  Delimiter
                </label>
                <select
                  id="csv-delimiter"
                  value={delimiter}
                  onChange={(e) => {
                    setDelimiter(e.target.value as CsvDelimiter);
                    setOutput(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value="auto">Auto-detect</option>
                  <option value=",">Comma (,)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value={'\t'}>Tab (\t)</option>
                </select>
              </div>

              <div>
                <label htmlFor="csv-sheet-name" className="block text-xs font-semibold text-slate-700">
                  Worksheet Name (max 31 chars)
                </label>
                <input
                  id="csv-sheet-name"
                  type="text"
                  maxLength={31}
                  value={sheetName}
                  onChange={(e) => {
                    setSheetName(e.target.value);
                    setOutput(null);
                  }}
                  placeholder="Sheet1"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="csv-output-name" className="block text-xs font-semibold text-slate-700">
                  Output Filename
                </label>
                <div className="mt-1.5 flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-blue-500">
                  <input
                    id="csv-output-name"
                    type="text"
                    value={sourceFilename}
                    onChange={(e) => setSourceFilename(e.target.value)}
                    placeholder="spreadsheet"
                    className="w-full rounded-l-lg px-3 py-2 text-sm text-slate-900 focus:outline-none"
                  />
                  <span className="border-l border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs text-slate-500">
                    .xlsx
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              {preview && (
                <p className="text-xs text-slate-600">
                  Detected <strong>{preview.totalRows.toLocaleString()}</strong> rows &times;{' '}
                  <strong>{preview.totalCols}</strong> columns &middot; Delimiter:{' '}
                  <span className="font-mono font-semibold text-slate-800">
                    {describeDelimiter(preview.detectedDelimiter)}
                  </span>
                </p>
              )}

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConvert}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                {isProcessing ? 'Building Workbook...' : 'Convert to Excel (.xlsx)'}
              </button>
            </div>
          </div>

          {preview && preview.rows.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <p className="text-xs font-semibold text-slate-700">
                  Table Preview (first {preview.rows.length} of {preview.totalRows.toLocaleString()}{' '}
                  rows)
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Clear
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50/70">
                    <tr>
                      {preview.rows[0].map((cell, idx) => (
                        <th
                          key={idx}
                          className="whitespace-nowrap px-3 py-2 font-semibold text-slate-800"
                        >
                          {cell || `Col ${idx + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {preview.rows.slice(1).map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/60">
                        {Array.from({ length: preview.totalCols }, (_, cIdx) => (
                          <td key={cIdx} className="whitespace-nowrap px-3 py-2 text-slate-700">
                            {row[cIdx] ?? ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {output && (
            <DownloadButton
              filename={output.filename}
              sizeBytes={output.blob.size}
              summary={`Built worksheet "${output.sheetName}" with ${output.rowCount.toLocaleString()} rows and ${output.colCount} auto-sized columns.`}
              buttonText="Download Excel Workbook"
              onDownload={() => downloadBlob(output.blob, output.filename)}
              onReset={handleReset}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CsvToExcel;
