import type { ToolConfig } from '@/lib/tool-types';

export const aiTokenCostCalculatorConfig: ToolConfig = {
  slug: 'ai-token-cost-calculator',
  name: 'AI Token & LLM API Cost Calculator',
  category: 'developer',
  badge: 'AI / LLM',
  privacyBadge: 'Counted locally — prompts never uploaded',
  seoTitle: 'AI Token & LLM API Cost Calculator Free | ToolsFlash',
  seoDescription:
    'Count prompt tokens and compare monthly OpenAI, Claude, Gemini, and DeepSeek API costs with caching discounts locally in your browser. Zero uploads.',
  h1: 'AI Token Counter & LLM API Cost Calculator',
  intro:
    'AI Token & LLM API Cost Calculator estimates prompt tokens locally and models per-request, daily, monthly, and annual API spend across GPT, Claude, Gemini, DeepSeek, and custom LLM pricing tiers.',
  shortDescription: 'Count prompt tokens and compare monthly OpenAI, Claude, Gemini & DeepSeek API costs.',
  icon: 'json',
  howTo: [
    'Paste your system prompt, JSON schema, or sample transcript into the local token counter (or type a manual input token count).',
    'Set expected output tokens per completion and your daily API request volume.',
    'Adjust the Prompt Cache Hit slider to model repeated system-prompt discounts across cached tokens.',
    'Compare monthly and annual estimates across major models or copy the comparison table as CSV.',
  ],
  whyUse: [
    'Counts BPE-style tokens locally inside your browser so proprietary system prompts and user records stay completely private.',
    'Compares Frontier, Fast, and Budget LLM API pricing side by side across per-call, daily, monthly, and annual budgets.',
    'Models prompt-caching savings automatically for agents and RAG apps that reuse long system instructions.',
    'Includes a Custom API Rate row for batch discounts, fine-tuned endpoints, or self-hosted GPU cost-per-million estimates.',
  ],
  tips: [
    'Remember that output tokens usually cost 3x to 8x more than input tokens—constraining JSON verbosity cuts production bills fast.',
    'Route classification and extraction steps to fast models (Gemini Flash, GPT-4.1 Mini, Haiku) and reserve frontier tiers for complex reasoning.',
    'Keep static system prompts at the top of every message array to maximize provider prompt-cache hit rates.',
  ],
  privacyNote:
    'AI Token & LLM API Cost Calculator runs all tokenization estimates and cost math strictly inside your browser tab using pure JavaScript. Prompts, API schemas, and traffic figures never leave your device.',
  limitations: [
    'Uses a lightweight BPE heuristic accurate within roughly 5%–10% of provider-specific vocabularies (o200k_base, Claude, SentencePiece).',
    'Reference $/1M rates represent standard public text API tiers and exclude image, audio, web-search grounding, or long-context surcharges.',
    'Verify live provider pricing tables before committing enterprise production budgets.',
  ],
  faq: [
    {
      q: 'How many characters or words equal one LLM token?',
      a: 'In English prose, 1 token averages roughly 4 characters or about 0.75 words (100 tokens ≈ 75 words). Dense JSON, code syntax, and CJK scripts generally consume more tokens per character.',
    },
    {
      q: 'Why do output tokens cost more than input tokens in LLM APIs?',
      a: 'Input tokens are processed in parallel during prefill, whereas output tokens are generated sequentially one token at a time—requiring significantly more GPU memory bandwidth per token.',
    },
    {
      q: 'How does prompt caching lower monthly AI API costs?',
      a: 'When your application sends the same long system prompt or tool schema repeatedly, providers discount cached input tokens by 75% to 90%, dramatically reducing spend on agent and RAG workloads.',
    },
    {
      q: 'Is it safe to paste proprietary prompts or customer data here?',
      a: 'Yes. ToolsFlash runs all token counting and pricing arithmetic 100% locally in your browser with zero server calls or prompt logging.',
    },
  ],
  related: ['ai-prompt-builder', 'code-playground', 'json-formatter', 'word-counter', 'regex-tester', 'utm-roas-calculator'],
  keywords: [
    'ai token cost calculator',
    'llm api pricing calculator',
    'openai token calculator',
    'claude api cost calculator',
    'gemini token cost estimator',
    'llm token counter online',
    'prompt caching cost calculator',
    'ai api monthly budget estimator',
  ],
};
