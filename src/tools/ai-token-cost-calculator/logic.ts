export interface TokenEstimate {
  tokens: number;
  words: number;
  characters: number;
  bytes: number;
  charsPerToken: number;
}

export interface LlmModelSpec {
  id: string;
  provider: string;
  name: string;
  tier: 'Frontier' | 'Fast / Balanced' | 'Budget / Open';
  contextWindow: number;
  inputPer1M: number; // USD per 1M input tokens
  cachedInputPer1M: number; // USD per 1M cached input tokens
  outputPer1M: number; // USD per 1M output tokens
}

export interface CostForecastInput {
  inputTokens: number;
  outputTokens: number;
  requestsPerDay: number;
  cacheHitPercent: number; // 0..95
  daysPerMonth?: number;
  customInputPer1M?: number;
  customOutputPer1M?: number;
}

export interface ModelCostRow {
  model: LlmModelSpec;
  costPerRequest: number;
  dailyCost: number;
  monthlyCost: number;
  monthlyWithoutCache: number;
  monthlyCacheSavings: number;
  annualCost: number;
  contextUsagePercent: number;
}

/**
 * Curated reference API rates (USD per 1M tokens).
 * Engineers can also tune the Custom Model row for exact enterprise or batch pricing.
 */
export const LLM_MODELS: LlmModelSpec[] = [
  {
    id: 'gemini-2.5-flash',
    provider: 'Google',
    name: 'Gemini 2.5 Flash',
    tier: 'Fast / Balanced',
    contextWindow: 1_000_000,
    inputPer1M: 0.3,
    cachedInputPer1M: 0.075,
    outputPer1M: 2.5,
  },
  {
    id: 'gemini-2.5-pro',
    provider: 'Google',
    name: 'Gemini 2.5 Pro',
    tier: 'Frontier',
    contextWindow: 1_000_000,
    inputPer1M: 1.25,
    cachedInputPer1M: 0.31,
    outputPer1M: 10.0,
  },
  {
    id: 'gpt-4.1-mini',
    provider: 'OpenAI',
    name: 'GPT-4.1 Mini',
    tier: 'Fast / Balanced',
    contextWindow: 1_047_576,
    inputPer1M: 0.4,
    cachedInputPer1M: 0.1,
    outputPer1M: 1.6,
  },
  {
    id: 'gpt-4.1',
    provider: 'OpenAI',
    name: 'GPT-4.1',
    tier: 'Frontier',
    contextWindow: 1_047_576,
    inputPer1M: 2.0,
    cachedInputPer1M: 0.5,
    outputPer1M: 8.0,
  },
  {
    id: 'claude-haiku-4.5',
    provider: 'Anthropic',
    name: 'Claude Haiku 4.5',
    tier: 'Fast / Balanced',
    contextWindow: 200_000,
    inputPer1M: 1.0,
    cachedInputPer1M: 0.1,
    outputPer1M: 5.0,
  },
  {
    id: 'claude-sonnet-4',
    provider: 'Anthropic',
    name: 'Claude Sonnet 4',
    tier: 'Frontier',
    contextWindow: 200_000,
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    outputPer1M: 15.0,
  },
  {
    id: 'deepseek-v3',
    provider: 'DeepSeek',
    name: 'DeepSeek V3 / Chat',
    tier: 'Budget / Open',
    contextWindow: 128_000,
    inputPer1M: 0.27,
    cachedInputPer1M: 0.07,
    outputPer1M: 1.1,
  },
  {
    id: 'llama-3.3-70b',
    provider: 'Meta (Hosted API)',
    name: 'Llama 3.3 70B',
    tier: 'Budget / Open',
    contextWindow: 128_000,
    inputPer1M: 0.59,
    cachedInputPer1M: 0.59,
    outputPer1M: 0.79,
  },
];

/**
 * Estimates BPE-style subword tokens locally without downloading large vocabulary files.
 * Accounts for English prose, long technical identifiers, JSON/code punctuation, numbers, and CJK/emoji.
 */
export function estimateTokens(text: string): TokenEstimate {
  if (!text) {
    return { tokens: 0, words: 0, characters: 0, bytes: 0, charsPerToken: 0 };
  }

  const characters = text.length;
  const bytes = new TextEncoder().encode(text).length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  // Match CJK/wide scripts, alphanumeric runs, numeric runs, or punctuation/symbol runs
  const chunks =
    text.match(
      /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]|[A-Za-z]+|\d+|[^\sA-Za-z0-9]+|\n+/g
    ) || [];

  let tokenTotal = 0;
  for (const chunk of chunks) {
    if (/^[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]$/.test(chunk)) {
      tokenTotal += 1.5; // CJK characters average ~1-2 BPE tokens
    } else if (/^\n+$/.test(chunk)) {
      tokenTotal += Math.ceil(chunk.length / 2);
    } else if (/^\d+$/.test(chunk)) {
      tokenTotal += Math.ceil(chunk.length / 3); // Most BPE tokenizers group 1-3 digits
    } else if (/^[A-Za-z]+$/.test(chunk)) {
      tokenTotal += chunk.length <= 4 ? 1 : Math.ceil(chunk.length / 4.3);
    } else {
      tokenTotal += Math.max(1, Math.ceil(chunk.length / 2));
    }
  }

  const tokens = Math.max(1, Math.round(tokenTotal));
  return {
    tokens,
    words,
    characters,
    bytes,
    charsPerToken: Number((characters / tokens).toFixed(2)),
  };
}

export function calculateModelCost(
  model: LlmModelSpec,
  input: CostForecastInput
): ModelCostRow {
  const safeInput = Math.max(0, Number.isFinite(input.inputTokens) ? input.inputTokens : 0);
  const safeOutput = Math.max(0, Number.isFinite(input.outputTokens) ? input.outputTokens : 0);
  const safeReqDay = Math.max(0, Number.isFinite(input.requestsPerDay) ? input.requestsPerDay : 0);
  const cacheFraction = Math.max(0, Math.min(0.95, (input.cacheHitPercent || 0) / 100));
  const days = input.daysPerMonth && input.daysPerMonth > 0 ? input.daysPerMonth : 30;

  const uncachedInputCost = (safeInput * (1 - cacheFraction) * model.inputPer1M) / 1_000_000;
  const cachedInputCost = (safeInput * cacheFraction * model.cachedInputPer1M) / 1_000_000;
  const outputCost = (safeOutput * model.outputPer1M) / 1_000_000;

  const costPerRequest = uncachedInputCost + cachedInputCost + outputCost;
  const rawCostPerRequest =
    (safeInput * model.inputPer1M) / 1_000_000 + outputCost;

  const dailyCost = costPerRequest * safeReqDay;
  const monthlyCost = dailyCost * days;
  const monthlyWithoutCache = rawCostPerRequest * safeReqDay * days;
  const monthlyCacheSavings = Math.max(0, monthlyWithoutCache - monthlyCost);
  const annualCost = dailyCost * 365;
  const contextUsagePercent =
    model.contextWindow > 0 ? ((safeInput + safeOutput) / model.contextWindow) * 100 : 0;

  return {
    model,
    costPerRequest,
    dailyCost,
    monthlyCost,
    monthlyWithoutCache,
    monthlyCacheSavings,
    annualCost,
    contextUsagePercent,
  };
}

export function calculateAllModelCosts(input: CostForecastInput): ModelCostRow[] {
  const models: LlmModelSpec[] = [...LLM_MODELS];
  if (
    typeof input.customInputPer1M === 'number' &&
    typeof input.customOutputPer1M === 'number' &&
    (input.customInputPer1M > 0 || input.customOutputPer1M > 0)
  ) {
    models.push({
      id: 'custom-model',
      provider: 'Custom',
      name: 'Custom API Rate',
      tier: 'Fast / Balanced',
      contextWindow: 128_000,
      inputPer1M: Math.max(0, input.customInputPer1M),
      cachedInputPer1M: Math.max(0, input.customInputPer1M * 0.25),
      outputPer1M: Math.max(0, input.customOutputPer1M),
    });
  }
  return models
    .map((m) => calculateModelCost(m, input))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

export function formatUsd(amount: number): string {
  if (amount === 0) return '$0.00';
  if (amount < 0.0001) return `$${amount.toFixed(6)}`;
  if (amount < 0.01) return `$${amount.toFixed(4)}`;
  if (amount < 100) return `$${amount.toFixed(2)}`;
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
