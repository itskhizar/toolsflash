export type CsvDelimiterOption = 'auto' | ',' | ';' | '\t' | '|';
export type JsonIndentOption = 0 | 2 | 4;

export interface CsvToJsonOptions {
  delimiter?: CsvDelimiterOption;
  hasHeader?: boolean;
  dynamicTyping?: boolean;
  indent?: JsonIndentOption;
}

export interface CsvToJsonResult {
  output: string;
  data: unknown[];
  rowCount: number;
  columnCount: number;
  detectedDelimiter: string;
  warnings: string[];
}

/**
 * Converts CSV text into formatted JSON asynchronously using PapaParse.
 */
export async function convertCsvToJson(
  csvText: string,
  opts: CsvToJsonOptions = {}
): Promise<CsvToJsonResult> {
  const trimmed = csvText.trim();
  if (!trimmed) {
    throw new Error('CSV input is empty. Paste CSV rows or upload a .csv file.');
  }

  const {
    delimiter = 'auto',
    hasHeader = true,
    dynamicTyping = true,
    indent = 2,
  } = opts;

  const papaModule = await import('papaparse');
  const Papa = papaModule.default ?? papaModule;

  const parsed = Papa.parse<Record<string, unknown> | unknown[]>(trimmed, {
    delimiter: delimiter === 'auto' ? '' : delimiter,
    header: hasHeader,
    dynamicTyping,
    skipEmptyLines: 'greedy',
  });

  const warnings = parsed.errors.map((err) => {
    const rowLabel = typeof err.row === 'number' ? `Row ${err.row + 1}: ` : '';
    return `${rowLabel}${err.message}`;
  });

  const rows = Array.isArray(parsed.data) ? parsed.data : [];
  let columnCount = 0;
  if (hasHeader && Array.isArray(parsed.meta.fields)) {
    columnCount = parsed.meta.fields.length;
  } else if (rows.length > 0 && Array.isArray(rows[0])) {
    columnCount = rows[0].length;
  }

  const output = indent === 0 ? JSON.stringify(rows) : JSON.stringify(rows, null, indent);

  return {
    output,
    data: rows,
    rowCount: rows.length,
    columnCount,
    detectedDelimiter: parsed.meta.delimiter || ',',
    warnings,
  };
}
