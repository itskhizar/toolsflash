import { sanitizeFilename } from '@/lib/download';

export const XLSX_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export interface ExcelSheetInfo {
  name: string;
  rowCount: number;
  colCount: number;
}

export interface SplitExcelPart {
  filename: string;
  sheetName: string;
  rowCount: number;
  bytes: Uint8Array;
}

type XlsxModule = typeof import('xlsx');
type JSZipClass = typeof import('jszip');

async function loadXlsx(): Promise<XlsxModule> {
  const mod = await import('xlsx');
  const maybeDefault = (mod as unknown as { default?: XlsxModule }).default;
  return maybeDefault && typeof maybeDefault.read === 'function' ? maybeDefault : mod;
}

async function loadJSZip(): Promise<JSZipClass> {
  const mod = await import('jszip');
  const maybeDefault = (mod as unknown as { default?: JSZipClass }).default;
  return maybeDefault ?? (mod as unknown as JSZipClass);
}

function toUint8(buffer: ArrayBuffer | Uint8Array): Uint8Array {
  return buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
}

function autoFitColumns(rows: unknown[][]): { wch: number }[] {
  const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const widths = new Array<number>(colCount).fill(8);
  const sampleLimit = Math.min(rows.length, 500);
  for (let r = 0; r < sampleLimit; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const val = row[c];
      const len = val === null || val === undefined ? 0 : String(val).length;
      if (len > widths[c]) widths[c] = len;
    }
  }
  return widths.map((w) => ({ wch: Math.min(50, Math.max(8, w + 2)) }));
}

/**
 * Inspects an Excel workbook buffer and returns each sheet's name and dimensions.
 */
export async function inspectWorkbookSheets(
  buffer: ArrayBuffer | Uint8Array
): Promise<ExcelSheetInfo[]> {
  const data = toUint8(buffer);
  if (data.byteLength === 0) {
    throw new Error('The selected Excel file is empty.');
  }

  const XLSX = await loadXlsx();
  const workbook = XLSX.read(data, { type: 'array' });

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('No worksheets were found inside this workbook.');
  }

  return workbook.SheetNames.map((name) => {
    const sheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
    return {
      name,
      rowCount: rows.length,
      colCount,
    };
  });
}

/**
 * Splits every worksheet in a workbook into its own standalone .xlsx workbook Uint8Array.
 */
export async function splitWorkbookBySheets(
  buffer: ArrayBuffer | Uint8Array,
  baseName = 'workbook'
): Promise<SplitExcelPart[]> {
  const data = toUint8(buffer);
  if (data.byteLength === 0) {
    throw new Error('The selected Excel file is empty.');
  }

  const XLSX = await loadXlsx();
  const workbook = XLSX.read(data, { type: 'array' });

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('No worksheets were found inside this workbook.');
  }

  const safeBase = sanitizeFilename(baseName, 'workbook');
  const usedNames = new Set<string>();
  const parts: SplitExcelPart[] = [];

  for (let i = 0; i < workbook.SheetNames.length; i++) {
    const sheetName = workbook.SheetNames[i];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });

    const singleWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(singleWb, sheet, sheetName);
    const raw = XLSX.write(singleWb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    const safeSheet = sanitizeFilename(sheetName, `sheet-${i + 1}`);
    let filename = `${safeBase}-${safeSheet}.xlsx`;
    if (usedNames.has(filename)) {
      filename = `${safeBase}-${safeSheet}-${i + 1}.xlsx`;
    }
    usedNames.add(filename);

    parts.push({
      filename,
      sheetName,
      rowCount: rows.length,
      bytes: new Uint8Array(raw),
    });
  }

  return parts;
}

/**
 * Splits a single worksheet inside an Excel workbook into multiple .xlsx workbooks by rows per file.
 */
export async function splitWorkbookSheetByRows(
  buffer: ArrayBuffer | Uint8Array,
  sheetName: string,
  rowsPerFile: number,
  keepHeader = true,
  baseName = 'workbook'
): Promise<SplitExcelPart[]> {
  const data = toUint8(buffer);
  if (data.byteLength === 0) {
    throw new Error('The selected Excel file is empty.');
  }
  const chunkSize = Math.floor(rowsPerFile);
  if (!Number.isFinite(chunkSize) || chunkSize < 1) {
    throw new Error('Rows per file must be at least 1.');
  }

  const XLSX = await loadXlsx();
  const workbook = XLSX.read(data, { type: 'array' });
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Worksheet "${sheetName}" was not found in this workbook.`);
  }

  const allRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  if (allRows.length === 0) {
    throw new Error(`Worksheet "${sheetName}" has no rows to split.`);
  }

  const headerRow = keepHeader ? allRows[0] : null;
  const dataRows = keepHeader ? allRows.slice(1) : allRows;

  if (keepHeader && dataRows.length === 0) {
    throw new Error(`Worksheet "${sheetName}" only contains a header row and no data rows.`);
  }

  const safeBase = sanitizeFilename(baseName, 'workbook');
  const safeSheet = sanitizeFilename(sheetName, 'sheet');
  const totalChunks = Math.ceil(dataRows.length / chunkSize);
  const padWidth = Math.max(2, String(totalChunks).length);
  const parts: SplitExcelPart[] = [];

  for (let idx = 0; idx < totalChunks; idx++) {
    const slice = dataRows.slice(idx * chunkSize, (idx + 1) * chunkSize);
    const rowsForSheet = headerRow ? [headerRow, ...slice] : slice;
    const ws = XLSX.utils.aoa_to_sheet(rowsForSheet);
    ws['!cols'] = autoFitColumns(rowsForSheet);

    const newWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(newWb, ws, sheetName.slice(0, 31) || 'Sheet1');
    const raw = XLSX.write(newWb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    const partNum = String(idx + 1).padStart(padWidth, '0');

    parts.push({
      filename: `${safeBase}-${safeSheet}-part-${partNum}.xlsx`,
      sheetName,
      rowCount: slice.length,
      bytes: new Uint8Array(raw),
    });
  }

  return parts;
}

/**
 * Bundles multiple split .xlsx workbook parts into a single downloadable ZIP archive.
 */
export async function excelPartsToZipBytes(parts: SplitExcelPart[]): Promise<Uint8Array> {
  if (parts.length === 0) {
    throw new Error('No Excel workbook parts are available to zip.');
  }
  const JSZip = await loadJSZip();
  const zip = new JSZip();
  for (const part of parts) {
    zip.file(part.filename, part.bytes);
  }
  return zip.generateAsync({ type: 'uint8array' });
}
