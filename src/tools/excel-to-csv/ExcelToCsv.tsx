import React, { useState } from 'react';
import { Archive, Download, FileText, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  allSheetsToZipBytes,
  readWorkbookSheets,
  sheetToCsvText,
  type ExportDelimiter,
  type WorkbookSheetSummary,
} from './logic';

export const ExcelToCsv: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [workbookBuffer, setWorkbookBuffer] = useState<ArrayBuffer | null>(null);
  const [sheets, setSheets] = useState<WorkbookSheetSummary[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [delimiter, setDelimiter] = useState<ExportDelimiter>(',');
  const [includeBom, setIncludeBom] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setStatusMessage(null);
    const file = files[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const parsedSheets = await readWorkbookSheets(buffer, 10);
      setSourceFile(file);
      setWorkbookBuffer(buffer);
      setSheets(parsedSheets);
      setSelectedSheet(parsedSheets[0]?.name ?? '');
    } catch (err) {
      setSourceFile(null);
      setWorkbookBuffer(null);
      setSheets([]);
      setSelectedSheet('');
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read this Excel file. Ensure it is a valid, unencrypted .xlsx or .xls workbook.'
      );
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setWorkbookBuffer(null);
    setSheets([]);
    setSelectedSheet('');
    setError(null);
    setStatusMessage(null);
  };

  const activeSheet = sheets.find((s) => s.name === selectedSheet) ?? sheets[0] ?? null;

  const handleDownloadSingle = async () => {
    if (!workbookBuffer || !activeSheet || !sourceFile) return;
    setError(null);
    setIsExporting(true);
    try {
      const csv = await sheetToCsvText(workbookBuffer, activeSheet.name, delimiter, includeBom);
      const bytes = new TextEncoder().encode(csv);
      const blob = new Blob([new Uint8Array(bytes)], { type: 'text/csv;charset=utf-8' });
      const base = sanitizeFilename(sourceFile.name, 'spreadsheet');
      const sheetPart = sanitizeFilename(activeSheet.name, 'sheet');
      const filename = sheets.length === 1 ? `${base}.csv` : `${base}-${sheetPart}.csv`;
      downloadBlob(blob, filename);
      setStatusMessage(`Downloaded ${filename} (${formatBytes(blob.size)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export CSV.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (!workbookBuffer || !sourceFile) return;
    setError(null);
    setIsExporting(true);
    try {
      const { bytes, fileCount } = await allSheetsToZipBytes(
        workbookBuffer,
        sourceFile.name,
        delimiter,
        includeBom
      );
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
      const filename = `${sanitizeFilename(sourceFile.name, 'workbook')}-csv-sheets.zip`;
      downloadBlob(blob, filename);
      setStatusMessage(
        `Downloaded ${filename} containing ${fileCount} CSV ${fileCount === 1 ? 'file' : 'files'} (${formatBytes(blob.size)}).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ZIP archive.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        multiple={false}
        disabled={isExporting}
        label="Drop an .xlsx or .xls Excel workbook here"
        hint="Inspects all worksheets locally in your browser — export one CSV or all sheets as ZIP"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {sourceFile && sheets.length > 0 && (
        <div className="mt-5 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{sourceFile.name}</p>
                <p className="text-xs text-slate-500">
                  {formatBytes(sourceFile.size)} &middot; {sheets.length}{' '}
                  {sheets.length === 1 ? 'worksheet' : 'worksheets'} detected
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Start Over
              </button>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-slate-700">
                Worksheets ({sheets.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {sheets.map((sheet) => (
                  <button
                    key={sheet.name}
                    type="button"
                    onClick={() => setSelectedSheet(sheet.name)}
                    className={`rounded-xl border px-3.5 py-2 text-left text-xs transition-all ${
                      activeSheet?.name === sheet.name
                        ? 'border-blue-500 bg-blue-50 font-semibold text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="block font-semibold">{sheet.name}</span>
                    <span className="text-[11px] text-slate-500">
                      {sheet.rowCount.toLocaleString()} rows &times; {sheet.colCount} cols
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="excel-csv-delim" className="block text-xs font-semibold text-slate-700">
                  CSV Field Delimiter
                </label>
                <select
                  id="excel-csv-delim"
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value as ExportDelimiter)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  <option value=",">Comma (,) — Standard RFC-4180</option>
                  <option value=";">Semicolon (;) — European Excel</option>
                  <option value={'\t'}>Tab (\t) — TSV format</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={includeBom}
                    onChange={(e) => setIncludeBom(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    <strong className="block text-slate-900">Include UTF-8 BOM</strong>
                    Prevents garbled accents &amp; symbols when reopening in Microsoft Excel
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isExporting || !activeSheet}
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download &ldquo;{activeSheet?.name}&rdquo; (.csv)
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadAllZip}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                Download All {sheets.length} {sheets.length === 1 ? 'Sheet' : 'Sheets'} as ZIP
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
            >
              <FileText className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {activeSheet && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <p className="text-xs font-semibold text-slate-700">
                  Preview: &ldquo;{activeSheet.name}&rdquo; (showing{' '}
                  {activeSheet.previewRows.length} of {activeSheet.rowCount.toLocaleString()} rows)
                </p>
              </div>
              {activeSheet.previewRows.length === 0 ? (
                <p className="p-4 text-xs text-slate-500">This worksheet is empty.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50/70">
                      <tr>
                        {Array.from({ length: activeSheet.colCount }, (_, cIdx) => (
                          <th
                            key={cIdx}
                            className="whitespace-nowrap px-3 py-2 font-semibold text-slate-800"
                          >
                            {activeSheet.previewRows[0]?.[cIdx] || `Col ${cIdx + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeSheet.previewRows.slice(1).map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/60">
                          {Array.from({ length: activeSheet.colCount }, (_, cIdx) => (
                            <td key={cIdx} className="whitespace-nowrap px-3 py-2 text-slate-700">
                              {row[cIdx] ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExcelToCsv;
