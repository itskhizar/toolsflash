import type { ToolConfig } from '@/lib/tool-types';

export const aiPromptBuilderConfig: ToolConfig = {
  slug: 'ai-prompt-builder',
  name: 'AI Prompt Formatter & PII Scrubber',
  category: 'developer',
  badge: 'AI / Privacy',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript (Local Regex + BPE Estimator)',
  applicationCategory: 'DeveloperApplication',
  privacyBadge: '100% local in browser — zero LLM uploads',
  seoTitle: 'AI Prompt Formatter, PII Scrubber & Split | ToolsFlash.org',
  seoDescription:
    'Format structured XML/Markdown AI prompts, scrub PII and API keys locally, count tokens, and split long docs for LLM context windows. Zero uploads.',
  h1: 'AI Prompt Formatter, PII Secret Scrubber & Context Splitter',
  intro:
    'AI Prompt Formatter & PII Scrubber helps developers structure XML, Markdown, and JSON system prompts, redact emails, phone numbers, JWTs, and leaked API keys locally, and split oversized transcripts into token-budgeted context chunks—without sending a single character to any external server.',
  shortDescription: 'Structure AI prompts, redact PII/API keys locally, and split long context chunks.',
  icon: 'json',
  howTo: [
    'Use the Prompt Formatter tab to define your Role, Context, Task, Constraints, Output Format, and optional Few-Shot examples, then export clean XML, Markdown, or JSON messages.',
    'Switch to the PII & Secret Scrubber tab to mask emails, phone numbers, IPv4 addresses, SSNs, JWTs, and OpenAI/AWS/GitHub API keys with reversible placeholders before pasting into any AI assistant.',
    'Paste an AI reply containing placeholders back into the local Restore box to re-hydrate original values safely on your device.',
    'Open the Context-Window Splitter tab to slice long documents or logs into exact token budgets with overlap continuity and export all chunks as JSON.',
  ],
  whyUse: [
    'Prevents accidental credential leaks by catching common API key formats (sk-, sk-ant-, AIza, AKIA, ghp_), JWT bearer tokens, and customer PII locally before you leave the browser.',
    'Builds clean XML-tagged and Markdown-structured prompts that improve instruction adherence across Claude, Gemini, GPT, and open-weight LLMs.',
    'Splits massive logs, transcripts, and specifications along clean paragraph boundaries with configurable overlap tokens so multi-part prompts preserve context.',
    'Zero external LLM API calls, zero BYO API keys collected, and zero server logging—every character stays inside local browser RAM.',
  ],
  tips: [
    'Use XML Tags format (<role>, <context>, <task>, <constraints>) when prompting Claude or Gemini on complex multi-section tasks to prevent instruction bleeding.',
    'Keep a 50–200 token overlap when splitting technical logs or legal transcripts so sentences spanning chunk boundaries remain intelligible.',
    'Click Estimate API Cost right beside your formatted prompt to project monthly token spend in our AI Token & LLM API Cost Calculator.',
  ],
  privacyNote:
    'AI Prompt Formatter & PII Scrubber executes all prompt assembly, regex redaction, restoration maps, and token chunking strictly inside your local browser tab. Zero prompts, secrets, or logs ever leave your device.',
  limitations: [
    'Pattern-based PII scrubbing catches standard emails, US phone formats, IPv4s, SSNs, 16-digit cards, JWTs, and common cloud API keys, but cannot detect freeform human names or proprietary prose without manual review.',
    'Token counts use a lightweight BPE heuristic (~5%–10% variance vs. provider-specific tokenizers) to keep everything instant and offline.',
    'ToolsFlash does not execute prompts against external AI providers or collect user API keys—copy the scrubbed prompt into your preferred AI tool.',
  ],
  faq: [
    {
      q: 'Does ToolsFlash send my prompts or sensitive logs to OpenAI, Claude, or Gemini?',
      a: 'Never. This workbench runs 100% offline inside local browser JavaScript with zero external API requests, zero user API keys, and zero server logging.',
    },
    {
      q: 'How does reversible PII and API key redaction work?',
      a: 'Each detected email, phone number, JWT, or API key is replaced with a deterministic placeholder such as [EMAIL_1] or [API_KEY_1], while the lookup dictionary stays strictly in your local browser memory so you can restore the AI response afterward.',
    },
    {
      q: 'Should I format prompts using XML tags, Markdown, or JSON?',
      a: 'XML tags clearly delimit untrusted user context from system rules (ideal for Claude and Gemini), Markdown works universally across chat interfaces, and JSON Messages exports directly into standard chat-completions API payloads.',
    },
    {
      q: 'Why add overlap tokens when splitting long documents for LLM context windows?',
      a: 'Repeating 50 to 200 tokens from the end of one chunk at the start of the next preserves cross-paragraph references, variable definitions, and speaker continuity across multi-part prompts.',
    },
    {
      q: 'Can this tool catch every possible secret or personal detail automatically?',
      a: 'Regex redaction reliably masks structured identifiers (emails, keys, JWTs, phones, IPs, SSNs), but you should always give redacted text a quick visual scan for custom project codenames or personal names before sharing.',
    },
  ],
  related: [
    'ai-token-cost-calculator',
    'code-playground',
    'json-formatter',
    'regex-tester',
    'word-counter',
  ],
  keywords: [
    'ai prompt formatter',
    'pii scrubber for chatgpt',
    'redact api keys from prompt',
    'llm context window splitter',
    'xml prompt builder online',
    'prompt chunk splitter tokens',
  ],
};
