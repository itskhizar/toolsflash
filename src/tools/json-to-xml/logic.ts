export type XmlIndentOption = 0 | 2 | 4;

export interface JsonToXmlOptions {
  rootName?: string;
  itemName?: string;
  indent?: XmlIndentOption;
  includeDeclaration?: boolean;
}

export interface JsonToXmlResult {
  xml: string;
  nodeCount: number;
}

/**
 * Escapes XML character data safely.
 */
export function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Sanitizes an arbitrary JSON property key into a valid XML element tag name.
 */
export function sanitizeXmlTag(name: string, fallback = 'item'): string {
  const cleaned = name
    .trim()
    .replace(/[^a-zA-Z0-9_.-]+/g, '_')
    .replace(/^_+/, (match) => (match.length > 0 ? '_' : ''));

  if (!cleaned) return fallback;
  if (!/^[a-zA-Z_]/.test(cleaned)) {
    return `_${cleaned}`;
  }
  if (/^xml/i.test(cleaned)) {
    return `_${cleaned}`;
  }
  return cleaned;
}

/**
 * Converts a strict JSON string into well-formed XML with configurable root/item tags and indentation.
 */
export function jsonToXml(jsonText: string, opts: JsonToXmlOptions = {}): JsonToXmlResult {
  const trimmed = jsonText.trim();
  if (!trimmed) {
    throw new Error('JSON input is empty. Paste valid JSON or upload a .json file.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    throw new Error(
      err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON syntax.'
    );
  }

  const rootTag = sanitizeXmlTag(opts.rootName || 'root', 'root');
  const itemTag = sanitizeXmlTag(opts.itemName || 'item', 'item');
  const indentSize = opts.indent ?? 2;
  const includeDeclaration = opts.includeDeclaration ?? true;

  const nl = indentSize > 0 ? '\n' : '';
  const pad = (depth: number) => (indentSize > 0 ? ' '.repeat(depth * indentSize) : '');

  let nodeCount = 0;

  const serializeValue = (tagName: string, value: unknown, depth: number): string => {
    const safeTag = sanitizeXmlTag(tagName, itemTag);
    const prefix = pad(depth);

    if (value === null || value === undefined) {
      nodeCount += 1;
      return `${prefix}<${safeTag}/>`;
    }

    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      nodeCount += 1;
      const escaped = escapeXmlText(String(value));
      if (escaped.length === 0) {
        return `${prefix}<${safeTag}/>`;
      }
      return `${prefix}<${safeTag}>${escaped}</${safeTag}>`;
    }

    if (Array.isArray(value)) {
      nodeCount += 1;
      if (value.length === 0) {
        return `${prefix}<${safeTag}/>`;
      }
      const children = value.map((item) => serializeValue(itemTag, item, depth + 1)).join(nl);
      return `${prefix}<${safeTag}>${nl}${children}${nl}${prefix}</${safeTag}>`;
    }

    if (typeof value === 'object') {
      nodeCount += 1;
      const entries = Object.entries(value as Record<string, unknown>);
      if (entries.length === 0) {
        return `${prefix}<${safeTag}/>`;
      }
      const children = entries
        .map(([key, val]) => serializeValue(key, val, depth + 1))
        .join(nl);
      return `${prefix}<${safeTag}>${nl}${children}${nl}${prefix}</${safeTag}>`;
    }

    nodeCount += 1;
    return `${prefix}<${safeTag}>${escapeXmlText(String(value))}</${safeTag}>`;
  };

  const body = serializeValue(rootTag, parsed, 0);
  const declaration = includeDeclaration ? `<?xml version="1.0" encoding="UTF-8"?>${nl}` : '';

  return {
    xml: `${declaration}${body}`,
    nodeCount,
  };
}
