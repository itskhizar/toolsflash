export type CsvDelimiter = 'auto' | ',' | ';' | '\t';

export interface CsvToExcelOptions {
  sheetName?: string;
  delimiter?: CsvDelimiter;
}

export interface CsvPreviewResult {
  rows: string[][];
  totalRows: number;
  totalCols: number;
  detectedDelimiter: string;
}

export interface CsvToXlsxResult {
  bytes: Uint8Array;
  sheetName: string;
  rowCount: number;
  colCount: number;
  detectedDelimiter: string;
}

export const XLSX_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

type XlsxModule = typeof import('xlsx');
type PapaModule = typeof import('papaparse');

async function loadXlsx(): Promise<XlsxModule> {
  const mod = await import('xlsx');
  const maybeDefault = (mod as unknown as { default?: XlsxModule }).default;
  return maybeDefault && typeof maybeDefault.read === 'function' ? maybeDefault : mod;
}

async function loadPapa(): Promise<PapaModule> {
  const mod = await import('papaparse');
  const maybeDefault = (mod as unknown as { default?: PapaModule }).default;
  return maybeDefault && typeof maybeDefault.parse === 'function' ? maybeDefault : mod;
}

/**
 * Strips Excel-forbidden characters and enforces the 31-character worksheet name limit.
 */
export function sanitizeSheetName(name: string, fallback = 'Sheet1'): string {
  const cleaned = name
    .replace(/[\\/?*[\]:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 31)
    .trim();
  return cleaned || fallback;
}

function normalizeRows(rawRows: unknown[]): string[][] {
  return rawRows
    .filter((row): row is unknown[] => Array.isArray(row))
    .map((row) => row.map((cell) => (cell === null || cell === undefined ? '' : String(cell))));
}

/**
 * Parses CSV text with PapaParse and returns preview rows plus detected metadata.
 */
export async function parseCsvPreview(
  csvText: string,
  delimiter: CsvDelimiter = 'auto',
  maxPreviewRows = 10
): Promise<CsvPreviewResult> {
  if (!csvText.trim()) {
    return { rows: [], totalRows: 0, totalCols: 0, detectedDelimiter: ',' };
  }

  const Papa = await loadPapa();
  const parsed = Papa.parse<string[]>(csvText, {
    delimiter: delimiter === 'auto' ? '' : delimiter,
    skipEmptyLines: 'greedy',
  });

  const rows = normalizeRows(parsed.data);
  const totalCols = rows.reduce((max, r) => Math.max(max, r.length), 0);

  return {
    rows: rows.slice(0, maxPreviewRows),
    totalRows: rows.length,
    totalCols,
    detectedDelimiter: parsed.meta.delimiter || (delimiter === 'auto' ? ',' : delimiter),
  };
}

/**
 * Converts CSV text into a real .xlsx Excel workbook Uint8Array with auto-sized column widths.
 */
export async function csvTextToXlsxBytes(
  csvText: string,
  options: CsvToExcelOptions = {}
): Promise<CsvToXlsxResult> {
  if (!csvText.trim()) {
    throw new Error('Please upload a CSV file or paste CSV text before converting.');
  }

  const delimiter = options.delimiter ?? 'auto';
  const [Papa, XLSX] = await Promise.all([loadPapa(), loadXlsx()]);

  const parsed = Papa.parse<string[]>(csvText, {
    delimiter: delimiter === 'auto' ? '' : delimiter,
    skipEmptyLines: 'greedy',
  });

  const rows = normalizeRows(parsed.data);
  if (rows.length === 0) {
    throw new Error('No tabular rows were found in the CSV input.');
  }

  const colCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const colWidths = new Array<number>(colCount).fill(8);
  const sampleLimit = Math.min(rows.length, 500);
  for (let r = 0; r < sampleLimit; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const len = row[c].length;
      if (len > colWidths[c]) {
        colWidths[c] = len;
      }
    }
  }

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = colWidths.map((w) => ({ wch: Math.min(50, Math.max(8, w + 2)) }));

  const sheetName = sanitizeSheetName(options.sheetName ?? 'Sheet1', 'Sheet1');
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const raw = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const bytes = new Uint8Array(raw);

  return {
    bytes,
    sheetName,
    rowCount: rows.length,
    colCount,
    detectedDelimiter: parsed.meta.delimiter || (delimiter === 'auto' ? ',' : delimiter),
  };
}
