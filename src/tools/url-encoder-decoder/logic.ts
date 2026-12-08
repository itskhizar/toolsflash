export type UrlEncodeMode = 'component' | 'uri';

export interface QueryParamRow {
  id: string;
  key: string;
  value: string;
}

export interface ParsedQueryResult {
  baseUrl: string;
  hash: string;
  params: QueryParamRow[];
}

/**
 * Encodes text using either encodeURIComponent (default) or encodeURI.
 */
export function encodeUrlText(input: string, mode: UrlEncodeMode = 'component'): string {
  return mode === 'uri' ? encodeURI(input) : encodeURIComponent(input);
}

/**
 * Decodes percent-encoded text using decodeURIComponent or decodeURI.
 */
export function decodeUrlText(input: string, mode: UrlEncodeMode = 'component'): string {
  try {
    return mode === 'uri' ? decodeURI(input) : decodeURIComponent(input);
  } catch {
    throw new Error(
      'Malformed percent-encoded sequence. Check for stray "%" signs or invalid UTF-8 hex bytes.'
    );
  }
}

/**
 * Parses a full URL or raw query string (?a=1&b=hello%20world) into structured key-value rows.
 */
export function parseQueryParams(urlOrQuery: string): ParsedQueryResult {
  const trimmed = urlOrQuery.trim();
  if (!trimmed) {
    return { baseUrl: '', hash: '', params: [] };
  }

  let baseUrl = '';
  let queryStr = '';
  let hash = '';

  const hashIdx = trimmed.indexOf('#');
  const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  if (hashIdx >= 0) {
    hash = trimmed.slice(hashIdx);
  }

  const qIdx = withoutHash.indexOf('?');
  if (qIdx >= 0) {
    baseUrl = withoutHash.slice(0, qIdx);
    queryStr = withoutHash.slice(qIdx + 1);
  } else if (withoutHash.includes('=') && !withoutHash.includes('://')) {
    queryStr = withoutHash;
  } else {
    baseUrl = withoutHash;
  }

  const params: QueryParamRow[] = [];
  if (queryStr) {
    const searchParams = new URLSearchParams(queryStr);
    let idx = 0;
    for (const [key, value] of searchParams.entries()) {
      params.push({
        id: `qp-${idx}`,
        key,
        value,
      });
      idx += 1;
    }
  }

  return { baseUrl, hash, params };
}

/**
 * Reconstructs a properly encoded URL or query string from editable parameter rows.
 */
export function buildUrlFromParams(
  baseUrl: string,
  params: QueryParamRow[],
  hash = ''
): string {
  const active = params.filter((p) => p.key.length > 0 || p.value.length > 0);
  const query = active
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
    .join('&');

  const queryPart = query ? `?${query}` : '';
  return `${baseUrl}${queryPart}${hash}`;
}
