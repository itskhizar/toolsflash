import { sanitizeFilename } from '@/lib/download';

export type SplitCsvMode = 'rows' | 'parts';

export interface SplitCsvOptions {
  mode: SplitCsvMode;
  rowsPerFile?: number;
  parts?: number;
  repeatHeader?: boolean;
  baseName?: string;
}

export interface SplitCsvChunk {
  filename: string;
  csvText: string;
  dataRowCount: number;
  totalLineCount: number;
  sizeBytes: number;
}

export interface SplitCsvResult {
  chunks: SplitCsvChunk[];
  totalDataRows: number;
  hasHeader: boolean;
  delimiter: string;
}

type PapaModule = typeof import('papaparse');
type JSZipClass = typeof import('jszip');

async function loadPapa(): Promise<PapaModule> {
  const mod = await import('papaparse');
  const maybeDefault = (mod as unknown as { default?: PapaModule }).default;
  return maybeDefault && typeof maybeDefault.parse === 'function' ? maybeDefault : mod;
}

async function loadJSZip(): Promise<JSZipClass> {
  const mod = await import('jszip');
  const maybeDefault = (mod as unknown as { default?: JSZipClass }).default;
  return maybeDefault ?? (mod as unknown as JSZipClass);
}

/**
 * Splits CSV text into record-safe chunks either by max rows per file or into N balanced parts.
 */
export async function splitCsvText(
  csvText: string,
  options: SplitCsvOptions
): Promise<SplitCsvResult> {
  if (!csvText.trim()) {
    throw new Error('Please upload a CSV file or paste CSV text before splitting.');
  }

  const Papa = await loadPapa();
  const parsed = Papa.parse<string[]>(csvText, {
    skipEmptyLines: 'greedy',
  });

  const allRows = parsed.data
    .filter((row): row is string[] => Array.isArray(row))
    .map((row) => row.map((cell) => (cell === null || cell === undefined ? '' : String(cell))));

  if (allRows.length === 0) {
    throw new Error('No CSV rows were detected in the input.');
  }

  const delimiter = parsed.meta.delimiter || ',';
  const repeatHeader = options.repeatHeader ?? true;
  const headerRow = repeatHeader ? allRows[0] : null;
  const dataRows = repeatHeader ? allRows.slice(1) : allRows;

  if (repeatHeader && dataRows.length === 0) {
    throw new Error('The CSV contains only a header row and no data rows to split.');
  }

  const slices: string[][][] = [];

  if (options.mode === 'parts') {
    const requestedParts = Math.floor(options.parts ?? 2);
    if (!Number.isFinite(requestedParts) || requestedParts < 1) {
      throw new Error('Number of parts must be at least 1.');
    }
    const effectiveParts = Math.min(requestedParts, dataRows.length);
    let offset = 0;
    for (let i = 0; i < effectiveParts; i++) {
      const remainingRows = dataRows.length - offset;
      const remainingParts = effectiveParts - i;
      const chunkSize = Math.ceil(remainingRows / remainingParts);
      slices.push(dataRows.slice(offset, offset + chunkSize));
      offset += chunkSize;
    }
  } else {
    const rowsPerFile = Math.floor(options.rowsPerFile ?? 1000);
    if (!Number.isFinite(rowsPerFile) || rowsPerFile < 1) {
      throw new Error('Rows per file must be at least 1.');
    }
    for (let i = 0; i < dataRows.length; i += rowsPerFile) {
      slices.push(dataRows.slice(i, i + rowsPerFile));
    }
  }

  const safeBase = sanitizeFilename(options.baseName ?? 'split-csv', 'split-csv');
  const padWidth = String(slices.length).length;
  const encoder = new TextEncoder();

  const chunks: SplitCsvChunk[] = slices.map((slice, idx) => {
    const combinedRows = headerRow ? [headerRow, ...slice] : slice;
    const chunkCsv = Papa.unparse(combinedRows, { delimiter });
    const partLabel = String(idx + 1).padStart(Math.max(2, padWidth), '0');
    return {
      filename: `${safeBase}-part-${partLabel}.csv`,
      csvText: chunkCsv,
      dataRowCount: slice.length,
      totalLineCount: combinedRows.length,
      sizeBytes: encoder.encode(chunkCsv).byteLength,
    };
  });

  return {
    chunks,
    totalDataRows: dataRows.length,
    hasHeader: Boolean(headerRow),
    delimiter,
  };
}

/**
 * Bundles split CSV chunks into a single ZIP archive Uint8Array.
 */
export async function chunksToZipBytes(chunks: SplitCsvChunk[]): Promise<Uint8Array> {
  if (chunks.length === 0) {
    throw new Error('No split CSV chunks are available to zip.');
  }
  const JSZip = await loadJSZip();
  const zip = new JSZip();
  for (const chunk of chunks) {
    zip.file(chunk.filename, chunk.csvText);
  }
  return zip.generateAsync({ type: 'uint8array' });
}
