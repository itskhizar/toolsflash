/**
 * AI Prompt Formatter, Local PII / Secret Scrubber & Context-Window Chunk Splitter.
 * 100% browser-side TypeScript utility — zero external LLM API calls, zero API keys collected.
 */

import { estimateTokens } from '@/tools/ai-token-cost-calculator/logic';

export type PromptOutputFormat = 'markdown' | 'xml' | 'json';

export interface StructuredPromptInput {
  role: string;
  context: string;
  task: string;
  constraints: string;
  outputFormatSpec: string;
  exampleInput: string;
  exampleOutput: string;
  format: PromptOutputFormat;
}

export interface FormattedPromptResult {
  output: string;
  tokens: number;
  words: number;
  characters: number;
}

export function formatStructuredPrompt(input: StructuredPromptInput): FormattedPromptResult {
  const role = input.role.trim();
  const context = input.context.trim();
  const task = input.task.trim();
  const constraints = input.constraints
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);
  const outSpec = input.outputFormatSpec.trim();
  const exIn = input.exampleInput.trim();
  const exOut = input.exampleOutput.trim();

  let output = '';

  if (input.format === 'xml') {
    const parts: string[] = [];
    if (role) parts.push(`<role>\n${role}\n</role>`);
    if (context) parts.push(`<context>\n${context}\n</context>`);
    if (task) parts.push(`<task>\n${task}\n</task>`);
    if (constraints.length > 0) {
      parts.push(`<constraints>\n${constraints.map((c) => `- ${c}`).join('\n')}\n</constraints>`);
    }
    if (outSpec) parts.push(`<output_format>\n${outSpec}\n</output_format>`);
    if (exIn || exOut) {
      parts.push(
        `<example>\n${exIn ? `  <input>${exIn}</input>\n` : ''}${exOut ? `  <output>${exOut}</output>\n` : ''}</example>`
      );
    }
    output = parts.join('\n\n');
  } else if (input.format === 'json') {
    const messages: { role: string; content: string }[] = [];
    if (role) messages.push({ role: 'system', content: role });
    const userSections: string[] = [];
    if (context) userSections.push(`Context:\n${context}`);
    if (task) userSections.push(`Task:\n${task}`);
    if (constraints.length > 0) {
      userSections.push(`Constraints:\n${constraints.map((c) => `- ${c}`).join('\n')}`);
    }
    if (outSpec) userSections.push(`Output Format:\n${outSpec}`);
    if (exIn && exOut) {
      messages.push({ role: 'user', content: exIn });
      messages.push({ role: 'assistant', content: exOut });
    }
    if (userSections.length > 0) {
      messages.push({ role: 'user', content: userSections.join('\n\n') });
    }
    output = JSON.stringify({ messages }, null, 2);
  } else {
    const parts: string[] = [];
    if (role) parts.push(`## Role\n${role}`);
    if (context) parts.push(`## Context\n${context}`);
    if (task) parts.push(`## Task\n${task}`);
    if (constraints.length > 0) {
      parts.push(`## Constraints\n${constraints.map((c) => `- ${c}`).join('\n')}`);
    }
    if (outSpec) parts.push(`## Output Format\n${outSpec}`);
    if (exIn || exOut) {
      const exLines = ['## Example'];
      if (exIn) exLines.push(`**Input:** ${exIn}`);
      if (exOut) exLines.push(`**Output:** ${exOut}`);
      parts.push(exLines.join('\n'));
    }
    output = parts.join('\n\n');
  }

  const est = estimateTokens(output);
  return {
    output,
    tokens: est.tokens,
    words: est.words,
    characters: est.characters,
  };
}

export interface ScrubOptions {
  emails: boolean;
  phones: boolean;
  apiKeys: boolean;
  ipv4: boolean;
  ssnAndCards: boolean;
  jwtTokens: boolean;
}

export interface RedactionItem {
  placeholder: string;
  category: string;
  originalPreview: string;
  count: number;
}

export interface ScrubResult {
  redactedText: string;
  totalReplacements: number;
  items: RedactionItem[];
  restoreMap: Record<string, string>;
}

const SCRUB_RULES: {
  key: keyof ScrubOptions;
  category: string;
  prefix: string;
  regex: RegExp;
}[] = [
  {
    key: 'jwtTokens',
    category: 'JWT Bearer Token',
    prefix: 'JWT',
    regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  },
  {
    key: 'apiKeys',
    category: 'API Key / Secret',
    prefix: 'API_KEY',
    regex:
      /\b(?:sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{16,}|sk-ant-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{30,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{24,}|xox[baprs]-[A-Za-z0-9-]{16,})\b/g,
  },
  {
    key: 'emails',
    category: 'Email Address',
    prefix: 'EMAIL',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    key: 'ssnAndCards',
    category: 'SSN / Card Number',
    prefix: 'SENSITIVE_ID',
    regex: /\b(?:\d{3}-\d{2}-\d{4}|(?:\d{4}[-\s]?){3}\d{4})\b/g,
  },
  {
    key: 'ipv4',
    category: 'IPv4 Address',
    prefix: 'IP_ADDR',
    regex: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,
  },
  {
    key: 'phones',
    category: 'Phone Number',
    prefix: 'PHONE',
    regex: /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}(?!\w)/g,
  },
];

function maskPreview(raw: string): string {
  if (raw.length <= 6) return '***';
  return `${raw.slice(0, 3)}…${raw.slice(-2)}`;
}

export function scrubPiiAndSecrets(text: string, options: ScrubOptions): ScrubResult {
  let redacted = text;
  const valueToPlaceholder = new Map<string, string>();
  const restoreMap: Record<string, string> = {};
  const countsByPrefix: Record<string, number> = {};
  const itemsByPlaceholder = new Map<string, RedactionItem>();
  let totalReplacements = 0;

  for (const rule of SCRUB_RULES) {
    if (!options[rule.key]) continue;
    redacted = redacted.replace(rule.regex, (match) => {
      totalReplacements++;
      let placeholder = valueToPlaceholder.get(match);
      if (!placeholder) {
        countsByPrefix[rule.prefix] = (countsByPrefix[rule.prefix] || 0) + 1;
        placeholder = `[${rule.prefix}_${countsByPrefix[rule.prefix]}]`;
        valueToPlaceholder.set(match, placeholder);
        restoreMap[placeholder] = match;
        itemsByPlaceholder.set(placeholder, {
          placeholder,
          category: rule.category,
          originalPreview: maskPreview(match),
          count: 1,
        });
      } else {
        const existing = itemsByPlaceholder.get(placeholder);
        if (existing) existing.count += 1;
      }
      return placeholder;
    });
  }

  return {
    redactedText: redacted,
    totalReplacements,
    items: Array.from(itemsByPlaceholder.values()),
    restoreMap,
  };
}

export function restoreScrubbedText(redactedText: string, restoreMap: Record<string, string>): string {
  let restored = redactedText;
  for (const [placeholder, original] of Object.entries(restoreMap)) {
    restored = restored.split(placeholder).join(original);
  }
  return restored;
}

export interface ContextChunk {
  index: number;
  total: number;
  text: string;
  wrappedText: string;
  tokens: number;
  characters: number;
}

/**
 * Splits long documents, transcripts, or codebases into token-budgeted chunks
 * preserving paragraph boundaries and optional overlap context for LLM windows.
 */
export function splitIntoContextChunks(
  text: string,
  maxTokensPerChunk: number,
  overlapTokens = 0,
  includeHeaderWrapper = true
): ContextChunk[] {
  const clean = text.trim();
  if (!clean) return [];

  const maxTok = Math.max(100, Math.min(128000, Math.round(maxTokensPerChunk || 2000)));
  const safeOverlap = Math.max(0, Math.min(Math.floor(maxTok * 0.4), Math.round(overlapTokens || 0)));

  // Split into natural paragraphs first; fall back to word slicing if one block exceeds budget
  const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const units: string[] = [];
  for (const para of paragraphs) {
    if (estimateTokens(para).tokens <= maxTok) {
      units.push(para);
    } else {
      const words = para.split(/\s+/);
      let buf = '';
      for (const w of words) {
        const candidate = buf ? `${buf} ${w}` : w;
        if (buf && estimateTokens(candidate).tokens > maxTok) {
          units.push(buf);
          buf = w;
        } else {
          buf = candidate;
        }
      }
      if (buf) units.push(buf);
    }
  }

  const rawChunks: string[] = [];
  let currentParts: string[] = [];
  let currentTokens = 0;

  for (const unit of units) {
    const unitTok = estimateTokens(unit).tokens;
    if (currentParts.length > 0 && currentTokens + unitTok > maxTok) {
      rawChunks.push(currentParts.join('\n\n'));
      // Seed next chunk with overlap tail if requested
      if (safeOverlap > 0) {
        const overlapParts: string[] = [];
        let ovTok = 0;
        for (let i = currentParts.length - 1; i >= 0; i--) {
          const t = estimateTokens(currentParts[i]).tokens;
          if (ovTok + t > safeOverlap) break;
          overlapParts.unshift(currentParts[i]);
          ovTok += t;
        }
        currentParts = overlapParts;
        currentTokens = ovTok;
      } else {
        currentParts = [];
        currentTokens = 0;
      }
    }
    currentParts.push(unit);
    currentTokens += unitTok;
  }
  if (currentParts.length > 0) {
    rawChunks.push(currentParts.join('\n\n'));
  }

  const total = rawChunks.length;
  return rawChunks.map((chunkText, idx) => {
    const index = idx + 1;
    const wrappedText = includeHeaderWrapper
      ? `[Part ${index} of ${total} — wait for all parts before answering unless instructed]\n\n${chunkText}`
      : chunkText;
    const est = estimateTokens(wrappedText);
    return {
      index,
      total,
      text: chunkText,
      wrappedText,
      tokens: est.tokens,
      characters: wrappedText.length,
    };
  });
}
