import React, { useState } from 'react';
import { Archive, Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { Dropzone } from '@/components/tool-ui/Dropzone';
import { ErrorMessage } from '@/components/tool-ui/ErrorMessage';
import { downloadBlob, formatBytes, sanitizeFilename } from '@/lib/download';
import {
  excelPartsToZipBytes,
  inspectWorkbookSheets,
  splitWorkbookBySheets,
  splitWorkbookSheetByRows,
  XLSX_MIME,
  type ExcelSheetInfo,
  type SplitExcelPart,
} from './logic';

type SplitExcelMode = 'sheets' | 'rows';

const ROW_PRESETS = [500, 1000, 5000];

export const SplitExcel: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [workbookBuffer, setWorkbookBuffer] = useState<ArrayBuffer | null>(null);
  const [sheets, setSheets] = useState<ExcelSheetInfo[]>([]);
  const [mode, setMode] = useState<SplitExcelMode>('sheets');
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [rowsPerFile, setRowsPerFile] = useState<number>(1000);
  const [keepHeader, setKeepHeader] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parts, setParts] = useState<SplitExcelPart[]>([]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setParts([]);
    const file = files[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const info = await inspectWorkbookSheets(buffer);
      setSourceFile(file);
      setWorkbookBuffer(buffer);
      setSheets(info);
      setSelectedSheet(info[0]?.name ?? '');
      setMode(info.length > 1 ? 'sheets' : 'rows');
    } catch (err) {
      setSourceFile(null);
      setWorkbookBuffer(null);
      setSheets([]);
      setSelectedSheet('');
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read this Excel workbook. Ensure it is an unencrypted .xlsx or .xls file.'
      );
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setWorkbookBuffer(null);
    setSheets([]);
    setSelectedSheet('');
    setParts([]);
    setError(null);
  };

  const handleSplit = async () => {
    if (!workbookBuffer || !sourceFile) return;
    setError(null);
    setParts([]);
    setIsProcessing(true);

    try {
      const baseName = sanitizeFilename(sourceFile.name, 'workbook');
      const generated =
        mode === 'sheets'
          ? await splitWorkbookBySheets(workbookBuffer, baseName)
          : await splitWorkbookSheetByRows(
              workbookBuffer,
              selectedSheet || sheets[0]?.name || '',
              rowsPerFile,
              keepHeader,
              baseName
            );
      setParts(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split Excel workbook.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadPart = (part: SplitExcelPart) => {
    const blob = new Blob([new Uint8Array(part.bytes)], { type: XLSX_MIME });
    downloadBlob(blob, part.filename);
  };

  const handleDownloadAllZip = async () => {
    if (parts.length === 0 || !sourceFile) return;
    setError(null);
    setIsZipping(true);
    try {
      const zipBytes = await excelPartsToZipBytes(parts);
      const blob = new Blob([new Uint8Array(zipBytes)], { type: 'application/zip' });
      downloadBlob(blob, `${sanitizeFilename(sourceFile.name, 'workbook')}-split-excel.zip`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div>
      <Dropzone
        accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        multiple={false}
        disabled={isProcessing}
        label="Drop an .xlsx or .xls workbook here to split"
        hint="Split every worksheet tab or divide one sheet by rows per file — 100% in your browser"
        onFilesSelected={handleFilesSelected}
      />

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {sourceFile && sheets.length > 0 && (
        <div className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{sourceFile.name}</p>
              <p className="text-xs text-slate-500">
                {formatBytes(sourceFile.size)} &middot; {sheets.length}{' '}
                {sheets.length === 1 ? 'worksheet' : 'worksheets'}:{' '}
                {sheets.map((s) => `${s.name} (${s.rowCount.toLocaleString()} rows)`).join(', ')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Change file
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('sheets');
                setParts([]);
              }}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                mode === 'sheets'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Split Every Worksheet</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Export all {sheets.length} {sheets.length === 1 ? 'tab' : 'tabs'} into separate .xlsx
                workbooks
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('rows');
                setParts([]);
              }}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                mode === 'rows'
                  ? 'border-blue-500 bg-blue-50/80 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Split One Worksheet by Rows</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Chunk one large sheet into row-capped .xlsx workbooks
              </p>
            </button>
          </div>

          {mode === 'rows' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="split-excel-sheet" className="block text-xs font-semibold text-slate-700">
                  Worksheet to Split
                </label>
                <select
                  id="split-excel-sheet"
                  value={selectedSheet}
                  onChange={(e) => {
                    setSelectedSheet(e.target.value);
                    setParts([]);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  {sheets.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name} ({s.rowCount.toLocaleString()} rows)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="split-excel-rows" className="text-xs font-semibold text-slate-700">
                    Rows per Workbook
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
                  id="split-excel-rows"
                  type="number"
                  min={1}
                  step={1}
                  value={rowsPerFile}
                  onChange={(e) => setRowsPerFile(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={keepHeader}
                    onChange={(e) => setKeepHeader(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    <strong className="block text-slate-900">Repeat header row in every file</strong>
                    Copies row 1 column headers into every split .xlsx workbook
                  </span>
                </label>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleSplit}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              {isProcessing
                ? 'Splitting Workbook...'
                : mode === 'sheets'
                  ? `Split Into ${sheets.length} Workbooks`
                  : 'Split Sheet by Rows'}
            </button>
          </div>
        </div>
      )}

      {parts.length > 0 && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Split complete — {parts.length} Excel {parts.length === 1 ? 'file' : 'files'} ready
              </p>
              <p className="text-xs text-emerald-800">
                Download individual .xlsx workbooks below or export everything as one ZIP archive.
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
            {parts.map((part) => (
              <li
                key={part.filename}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium text-slate-900">
                    {part.filename}
                  </p>
                  <p className="text-xs text-slate-500">
                    Sheet: {part.sheetName} &middot; {part.rowCount.toLocaleString()} rows &middot;{' '}
                    {formatBytes(part.bytes.byteLength)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadPart(part)}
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

export default SplitExcel;
