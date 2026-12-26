import { sanitizeFilename } from '@/lib/download';

export type ExportDelimiter = ',' | ';' | '\t';

export interface WorkbookSheetSummary {
  name: string;
  rowCount: number;
  colCount: number;
  previewRows: string[][];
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

/**
 * Reads an Excel workbook buffer and returns every worksheet's name, row/column counts, and preview rows.
 */
export async function readWorkbookSheets(
  buffer: ArrayBuffer | Uint8Array,
  maxPreviewRows = 10
): Promise<WorkbookSheetSummary[]> {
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
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    const rows = matrix.map((row) =>
      row.map((cell) => (cell === null || cell === undefined ? '' : String(cell)))
    );
    const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);

    return {
      name,
      rowCount: rows.length,
      colCount,
      previewRows: rows.slice(0, maxPreviewRows),
    };
  });
}

/**
 * Exports a single named worksheet from an Excel workbook buffer into delimited CSV text.
 */
export async function sheetToCsvText(
  buffer: ArrayBuffer | Uint8Array,
  sheetName: string,
  delimiter: ExportDelimiter = ',',
  includeBom = false
): Promise<string> {
  const data = toUint8(buffer);
  const XLSX = await loadXlsx();
  const workbook = XLSX.read(data, { type: 'array' });

  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Worksheet "${sheetName}" was not found in this workbook.`);
  }

  const csv = XLSX.utils.sheet_to_csv(sheet, { FS: delimiter });
  return includeBom ? `\uFEFF${csv}` : csv;
}

/**
 * Exports every worksheet in an Excel workbook into a single ZIP archive of CSV files.
 */
export async function allSheetsToZipBytes(
  buffer: ArrayBuffer | Uint8Array,
  baseName: string,
  delimiter: ExportDelimiter = ',',
  includeBom = false
): Promise<{ bytes: Uint8Array; fileCount: number }> {
  const data = toUint8(buffer);
  const [XLSX, JSZip] = await Promise.all([loadXlsx(), loadJSZip()]);
  const workbook = XLSX.read(data, { type: 'array' });

  if (workbook.SheetNames.length === 0) {
    throw new Error('No worksheets were found to export.');
  }

  const zip = new JSZip();
  const safeBase = sanitizeFilename(baseName, 'workbook');
  const usedNames = new Set<string>();

  for (let i = 0; i < workbook.SheetNames.length; i++) {
    const sheetName = workbook.SheetNames[i];
    const sheet = workbook.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet, { FS: delimiter });
    const content = includeBom ? `\uFEFF${csv}` : csv;
    const safeSheet = sanitizeFilename(sheetName, `sheet-${i + 1}`);
    let filename = `${safeBase}-${safeSheet}.csv`;
    if (usedNames.has(filename)) {
      filename = `${safeBase}-${safeSheet}-${i + 1}.csv`;
    }
    usedNames.add(filename);
    zip.file(filename, content);
  }

  const bytes = await zip.generateAsync({ type: 'uint8array' });
  return { bytes, fileCount: workbook.SheetNames.length };
}
