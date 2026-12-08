export type XmlToJsonIndent = 0 | 2 | 4;

export interface XmlToJsonOptions {
  indent?: XmlToJsonIndent;
  ignoreAttributes?: boolean;
  parsePrimitives?: boolean;
}

export interface XmlElementNode {
  tag: string;
  attributes: Record<string, string>;
  children: XmlElementNode[];
  textParts: string[];
}

export interface XmlToJsonResult {
  json: string;
  data: Record<string, unknown>;
  elementCount: number;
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

function isNameStartChar(ch: string): boolean {
  return /[a-zA-Z_:]/.test(ch);
}

function isNameChar(ch: string): boolean {
  return /[a-zA-Z0-9_.:-]/.test(ch);
}

/**
 * Strict, standalone pure-TypeScript XML parser compatible with both Node/Vitest and browsers.
 */
export function parseXmlDocument(xmlText: string): { root: XmlElementNode; elementCount: number } {
  const src = xmlText.replace(/^\uFEFF/, '');
  const len = src.length;
  let pos = 0;
  let elementCount = 0;

  const fail = (message: string, at: number = pos): never => {
    const { line, col } = getLineCol(src, at);
    throw new Error(`XML syntax error at line ${line}, column ${col}: ${message}`);
  };

  const skipWhitespace = () => {
    while (pos < len && /\s/.test(src[pos])) {
      pos += 1;
    }
  };

  const readName = (): string => {
    const start = pos;
    if (pos >= len || !isNameStartChar(src[pos])) {
      fail('Expected a valid XML identifier name.');
    }
    pos += 1;
    while (pos < len && isNameChar(src[pos])) {
      pos += 1;
    }
    return src.slice(start, pos);
  };

  const skipPrologConstructs = () => {
    while (pos < len) {
      skipWhitespace();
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
        let inQuote: string | null = null;
        pos += 9;
        let closed = false;
        while (pos < len) {
          const ch = src[pos];
          if (inQuote) {
            if (ch === inQuote) inQuote = null;
          } else if (ch === '"' || ch === "'") {
            inQuote = ch;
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
  };

  const stack: XmlElementNode[] = [];
  let root: XmlElementNode | null = null;

  skipPrologConstructs();
  if (pos >= len) {
    throw new Error('XML input is empty. Paste valid XML or upload an .xml file.');
  }

  while (pos < len) {
    if (src[pos] === '<') {
      if (src.startsWith('<!--', pos)) {
        const end = src.indexOf('-->', pos + 4);
        if (end === -1) fail('Unclosed XML comment.');
        pos = end + 3;
        continue;
      }

      if (src.startsWith('<![CDATA[', pos)) {
        if (stack.length === 0) fail('CDATA section is not allowed outside the root element.');
        const end = src.indexOf(']]>', pos + 9);
        if (end === -1) fail('Unclosed CDATA section.');
        const content = src.slice(pos + 9, end);
        stack[stack.length - 1].textParts.push(content);
        pos = end + 3;
        continue;
      }

      if (src.startsWith('<?', pos)) {
        const end = src.indexOf('?>', pos + 2);
        if (end === -1) fail('Unclosed XML processing instruction.');
        pos = end + 2;
        continue;
      }

      if (src.startsWith('</', pos)) {
        const closeStart = pos;
        pos += 2;
        const closeTag = readName();
        skipWhitespace();
        if (pos >= len || src[pos] !== '>') {
          fail(`Expected '>' to close </${closeTag}>.`);
        }
        pos += 1;

        if (stack.length === 0) {
          fail(`Unexpected closing tag </${closeTag}> with no matching opening tag.`, closeStart);
        }
        const openNode = stack.pop()!;
        if (openNode.tag !== closeTag) {
          fail(
            `Mismatched closing tag </${closeTag}>; expected </${openNode.tag}>.`,
            closeStart
          );
        }
        continue;
      }

      // Opening tag
      const openStart = pos;
      pos += 1;
      const tagName = readName();
      const attributes: Record<string, string> = {};
      let selfClosing = false;

      while (pos < len) {
        const beforeWs = pos;
        skipWhitespace();
        if (pos >= len) fail(`Unclosed start tag <${tagName}>.`, openStart);

        if (src.startsWith('/>', pos)) {
          selfClosing = true;
          pos += 2;
          break;
        }
        if (src[pos] === '>') {
          pos += 1;
          break;
        }
        if (pos === beforeWs) {
          fail(`Missing whitespace before attribute in <${tagName}>.`);
        }

        const attrName = readName();
        skipWhitespace();
        if (pos >= len || src[pos] !== '=') {
          fail(`Expected '=' after attribute "${attrName}" in <${tagName}>.`);
        }
        pos += 1;
        skipWhitespace();
        if (pos >= len || (src[pos] !== '"' && src[pos] !== "'")) {
          fail(`Attribute "${attrName}" value must be enclosed in quotes.`);
        }
        const quote = src[pos];
        pos += 1;
        const valStart = pos;
        const valEnd = src.indexOf(quote, valStart);
        if (valEnd === -1) {
          fail(`Unclosed quote for attribute "${attrName}" in <${tagName}>.`);
        }
        attributes[attrName] = decodeXmlEntities(src.slice(valStart, valEnd));
        pos = valEnd + 1;
      }

      const node: XmlElementNode = {
        tag: tagName,
        attributes,
        children: [],
        textParts: [],
      };
      elementCount += 1;

      if (stack.length === 0) {
        if (root !== null) {
          fail(`Unexpected second root element <${tagName}>.`, openStart);
        }
        root = node;
      } else {
        stack[stack.length - 1].children.push(node);
      }

      if (!selfClosing) {
        stack.push(node);
      }
    } else {
      const nextTag = src.indexOf('<', pos);
      const textEnd = nextTag === -1 ? len : nextTag;
      const rawChunk = src.slice(pos, textEnd);
      if (stack.length === 0) {
        if (rawChunk.trim().length > 0) {
          fail('Unexpected text outside root XML element.');
        }
      } else {
        stack[stack.length - 1].textParts.push(decodeXmlEntities(rawChunk));
      }
      pos = textEnd;
    }
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    fail(`Unclosed XML tag <${unclosed.tag}>.`, len);
  }

  if (!root) {
    throw new Error('No root XML element found.');
  }

  return { root, elementCount };
}

function coercePrimitive(value: string, parsePrimitives: boolean): unknown {
  if (!parsePrimitives) return value;
  const trimmed = value.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (Number.isSafeInteger(num) || (!Number.isInteger(num) && Number.isFinite(num))) {
      return num;
    }
  }
  return value;
}

function nodeToJsonValue(
  node: XmlElementNode,
  ignoreAttributes: boolean,
  parsePrimitives: boolean
): unknown {
  const hasAttrs = !ignoreAttributes && Object.keys(node.attributes).length > 0;
  const hasChildren = node.children.length > 0;
  const combinedText = node.textParts.join('').trim();

  if (!hasAttrs && !hasChildren) {
    if (combinedText.length === 0) return '';
    return coercePrimitive(combinedText, parsePrimitives);
  }

  const obj: Record<string, unknown> = {};

  if (hasAttrs) {
    obj['@attributes'] = { ...node.attributes };
  }

  for (const child of node.children) {
    const childVal = nodeToJsonValue(child, ignoreAttributes, parsePrimitives);
    if (Object.prototype.hasOwnProperty.call(obj, child.tag)) {
      const existing = obj[child.tag];
      if (Array.isArray(existing)) {
        existing.push(childVal);
      } else {
        obj[child.tag] = [existing, childVal];
      }
    } else {
      obj[child.tag] = childVal;
    }
  }

  if (combinedText.length > 0) {
    obj['#text'] = coercePrimitive(combinedText, parsePrimitives);
  }

  return obj;
}

/**
 * Parses an XML string and converts it into structured JSON with attributes, CDATA, and repeated arrays.
 */
export function xmlToJson(xmlText: string, opts: XmlToJsonOptions = {}): XmlToJsonResult {
  const { indent = 2, ignoreAttributes = false, parsePrimitives = false } = opts;
  const { root, elementCount } = parseXmlDocument(xmlText);
  const data: Record<string, unknown> = {
    [root.tag]: nodeToJsonValue(root, ignoreAttributes, parsePrimitives),
  };

  const json = indent === 0 ? JSON.stringify(data) : JSON.stringify(data, null, indent);
  return { json, data, elementCount };
}
