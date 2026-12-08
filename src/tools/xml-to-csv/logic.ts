export type CsvDelimiter = ',' | ';' | '\t' | '|';

export interface XmlToCsvOptions {
  delimiter?: CsvDelimiter;
  includeAttributes?: boolean;
  includeHeader?: boolean;
  recordTag?: string;
}

export interface XmlToCsvResult {
  csv: string;
  headers: string[];
  rows: string[][];
  recordTag: string;
  availableTags: string[];
}

interface XmlNode {
  tag: string;
  attributes: Record<string, string>;
  children: XmlNode[];
  textParts: string[];
}

function decodeXmlEntities(text: string): string {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (full, entity: string) => {
    switch (entity) {
      case 'amp':
        return '&';
      case 'lt':
        return '<';
      case 'gt':
        return '>';
      case 'quot':
        return '"';
      case 'apos':
        return "'";
      default:
        if (entity.startsWith('#x')) {
          const code = parseInt(entity.slice(2), 16);
          return Number.isFinite(code) ? String.fromCodePoint(code) : full;
        }
        if (entity.startsWith('#')) {
          const code = parseInt(entity.slice(1), 10);
          return Number.isFinite(code) ? String.fromCodePoint(code) : full;
        }
        return full;
    }
  });
}

function getLineCol(source: string, index: number): { line: number; col: number } {
  let line = 1;
  let lastNewline = -1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) {
      line += 1;
      lastNewline = i;
    }
  }
  return { line, col: index - lastNewline };
}

function parseXmlTree(xmlText: string): XmlNode {
  const src = xmlText.replace(/^\uFEFF/, '');
  const len = src.length;
  let pos = 0;

  const fail = (message: string, at: number = pos): never => {
    const { line, col } = getLineCol(src, at);
    throw new Error(`XML syntax error at line ${line}, column ${col}: ${message}`);
  };

  const skipWs = () => {
    while (pos < len && /\s/.test(src[pos])) pos += 1;
  };

  const readName = (): string => {
    const start = pos;
    if (pos >= len || !/[a-zA-Z_:]/.test(src[pos])) {
      fail('Expected valid XML tag or attribute name.');
    }
    pos += 1;
    while (pos < len && /[a-zA-Z0-9_.:-]/.test(src[pos])) pos += 1;
    return src.slice(start, pos);
  };

  // Skip XML declaration, comments, DOCTYPE
  while (pos < len) {
    skipWs();
    if (src.startsWith('<!--', pos)) {
      const end = src.indexOf('-->', pos + 4);
      if (end === -1) fail('Unclosed XML comment.');
      pos = end + 3;
    } else if (src.startsWith('<?', pos)) {
      const end = src.indexOf('?>', pos + 2);
      if (end === -1) fail('Unclosed XML processing instruction.');
      pos = end + 2;
    } else if (src.startsWith('<!DOCTYPE', pos) || src.startsWith('<!doctype', pos)) {
      let depth = 0;
      let quote: string | null = null;
      pos += 9;
      let closed = false;
      while (pos < len) {
        const ch = src[pos];
        if (quote) {
          if (ch === quote) quote = null;
        } else if (ch === '"' || ch === "'") {
          quote = ch;
        } else if (ch === '[') {
          depth += 1;
        } else if (ch === ']') {
          depth = Math.max(0, depth - 1);
        } else if (ch === '>' && depth === 0) {
          pos += 1;
          closed = true;
          break;
        }
        pos += 1;
      }
      if (!closed) fail('Unclosed DOCTYPE declaration.');
    } else {
      break;
    }
  }

  if (pos >= len) {
    throw new Error('XML input is empty. Paste valid XML or upload an .xml file.');
  }

  const stack: XmlNode[] = [];
  let root: XmlNode | null = null;

  while (pos < len) {
    if (src[pos] === '<') {
      if (src.startsWith('<!--', pos)) {
        const end = src.indexOf('-->', pos + 4);
        if (end === -1) fail('Unclosed XML comment.');
        pos = end + 3;
        continue;
      }
      if (src.startsWith('<![CDATA[', pos)) {
        if (stack.length === 0) fail('CDATA section outside root element.');
        const end = src.indexOf(']]>', pos + 9);
        if (end === -1) fail('Unclosed CDATA section.');
        stack[stack.length - 1].textParts.push(src.slice(pos + 9, end));
        pos = end + 3;
        continue;
      }
      if (src.startsWith('<?', pos)) {
        const end = src.indexOf('?>', pos + 2);
        if (end === -1) fail('Unclosed processing instruction.');
        pos = end + 2;
        continue;
      }
      if (src.startsWith('</', pos)) {
        const start = pos;
        pos += 2;
        const closeTag = readName();
        skipWs();
        if (pos >= len || src[pos] !== '>') fail(`Expected '>' to close </${closeTag}>.`);
        pos += 1;
        if (stack.length === 0) fail(`Unexpected closing tag </${closeTag}>.`, start);
        const open = stack.pop()!;
        if (open.tag !== closeTag) {
          fail(`Mismatched closing tag </${closeTag}>; expected </${open.tag}>.`, start);
        }
        continue;
      }

      const start = pos;
      pos += 1;
      const tag = readName();
      const attributes: Record<string, string> = {};
      let selfClosing = false;

      while (pos < len) {
        const beforeWs = pos;
        skipWs();
        if (pos >= len) fail(`Unclosed tag <${tag}>.`, start);
        if (src.startsWith('/>', pos)) {
          selfClosing = true;
          pos += 2;
          break;
        }
        if (src[pos] === '>') {
          pos += 1;
          break;
        }
        if (pos === beforeWs) fail(`Missing whitespace before attribute in <${tag}>.`);
        const attrName = readName();
        skipWs();
        if (pos >= len || src[pos] !== '=') fail(`Expected '=' after attribute "${attrName}".`);
        pos += 1;
        skipWs();
        if (pos >= len || (src[pos] !== '"' && src[pos] !== "'")) {
          fail(`Expected quoted value for attribute "${attrName}".`);
        }
        const q = src[pos];
        pos += 1;
        const valEnd = src.indexOf(q, pos);
        if (valEnd === -1) fail(`Unclosed quote for attribute "${attrName}".`);
        attributes[attrName] = decodeXmlEntities(src.slice(pos, valEnd));
        pos = valEnd + 1;
      }

      const node: XmlNode = { tag, attributes, children: [], textParts: [] };
      if (stack.length === 0) {
        if (root !== null) fail(`Unexpected second root element <${tag}>.`, start);
        root = node;
      } else {
        stack[stack.length - 1].children.push(node);
      }
      if (!selfClosing) stack.push(node);
    } else {
      const next = src.indexOf('<', pos);
      const end = next === -1 ? len : next;
      const chunk = src.slice(pos, end);
      if (stack.length === 0) {
        if (chunk.trim()) fail('Unexpected text outside root XML element.');
      } else {
        stack[stack.length - 1].textParts.push(decodeXmlEntities(chunk));
      }
      pos = end;
    }
  }

  if (stack.length > 0) {
    fail(`Unclosed XML tag <${stack[stack.length - 1].tag}>.`, len);
  }
  if (!root) {
    throw new Error('No root XML element found.');
  }
  return root;
}

function collectAvailableTags(root: XmlNode): string[] {
  const counts = new Map<string, number>();
  const queue: XmlNode[] = [root];
  while (queue.length > 0) {
    const node = queue.shift()!;
    counts.set(node.tag, (counts.get(node.tag) ?? 0) + 1);
    for (const child of node.children) {
      queue.push(child);
    }
  }
  return Array.from(counts.keys());
}

function detectDefaultRecordTag(root: XmlNode): string {
  // BFS for highest-level parent containing repeated sibling elements (most likely record rows)
  const queue: XmlNode[] = [root];
  while (queue.length > 0) {
    const node = queue.shift()!;
    const childCounts = new Map<string, number>();
    for (const child of node.children) {
      childCounts.set(child.tag, (childCounts.get(child.tag) ?? 0) + 1);
    }
    let bestTag = '';
    let bestCount = 1;
    for (const [tag, count] of childCounts.entries()) {
      if (count > bestCount) {
        bestCount = count;
        bestTag = tag;
      }
    }
    if (bestTag) return bestTag;
    for (const child of node.children) {
      queue.push(child);
    }
  }

  // Fallback: first child tag with its own sub-fields, or root itself
  const childWithFields = root.children.find(
    (c) => c.children.length > 0 || Object.keys(c.attributes).length > 0
  );
  if (childWithFields) return childWithFields.tag;
  return root.tag;
}

function collectNodesByTag(root: XmlNode, tag: string): XmlNode[] {
  const matches: XmlNode[] = [];
  const walk = (node: XmlNode) => {
    if (node.tag === tag) {
      matches.push(node);
      return;
    }
    for (const child of node.children) {
      walk(child);
    }
  };
  walk(root);
  return matches;
}

function flattenRecord(
  node: XmlNode,
  prefix: string,
  includeAttributes: boolean,
  out: Record<string, string>
): void {
  if (includeAttributes) {
    for (const [attrKey, attrVal] of Object.entries(node.attributes)) {
      const col = prefix ? `${prefix}.@${attrKey}` : `@${attrKey}`;
      out[col] = attrVal;
    }
  }

  const text = node.textParts.join('').trim();
  if (node.children.length === 0) {
    const col = prefix || node.tag;
    out[col] = text;
    return;
  }

  if (text.length > 0) {
    const col = prefix ? `${prefix}.#text` : '#text';
    out[col] = text;
  }

  // Group children by tag so repeated nested tags receive .0, .1 suffixes
  const grouped = new Map<string, XmlNode[]>();
  for (const child of node.children) {
    const list = grouped.get(child.tag);
    if (list) list.push(child);
    else grouped.set(child.tag, [child]);
  }

  for (const [childTag, list] of grouped.entries()) {
    const baseKey = prefix ? `${prefix}.${childTag}` : childTag;
    if (list.length === 1) {
      flattenRecord(list[0], baseKey, includeAttributes, out);
    } else {
      list.forEach((child, idx) => {
        flattenRecord(child, `${baseKey}.${idx}`, includeAttributes, out);
      });
    }
  }
}

function escapeCsvCell(value: string, delimiter: CsvDelimiter): string {
  const needsQuote =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r');
  if (!needsQuote) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

/**
 * Parses repeating XML record elements, flattens nested fields using dot notation, and outputs RFC-4180 CSV.
 */
export function xmlToCsv(xmlText: string, opts: XmlToCsvOptions = {}): XmlToCsvResult {
  const {
    delimiter = ',',
    includeAttributes = true,
    includeHeader = true,
    recordTag,
  } = opts;

  const root = parseXmlTree(xmlText);
  const availableTags = collectAvailableTags(root);
  const targetTag =
    recordTag && availableTags.includes(recordTag)
      ? recordTag
      : detectDefaultRecordTag(root);

  const recordNodes = collectNodesByTag(root, targetTag);
  if (recordNodes.length === 0) {
    throw new Error(`No <${targetTag}> record elements found in the XML document.`);
  }

  const flattenedRecords: Array<Record<string, string>> = [];
  const headerSet = new Set<string>();

  for (const record of recordNodes) {
    const rowObj: Record<string, string> = {};
    flattenRecord(record, '', includeAttributes, rowObj);
    flattenedRecords.push(rowObj);
    for (const key of Object.keys(rowObj)) {
      headerSet.add(key);
    }
  }

  const headers = Array.from(headerSet);
  const rows = flattenedRecords.map((record) =>
    headers.map((col) => record[col] ?? '')
  );

  const csvLines: string[] = [];
  if (includeHeader) {
    csvLines.push(headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter));
  }
  for (const row of rows) {
    csvLines.push(row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter));
  }

  return {
    csv: csvLines.join('\r\n'),
    headers,
    rows,
    recordTag: targetTag,
    availableTags,
  };
}
