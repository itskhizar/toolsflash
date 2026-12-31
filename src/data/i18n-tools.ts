import type { ToolConfig } from '@/lib/tool-types';
import { getToolUrl } from '@/lib/tool-types';
import { LIVE_TOOL_CONFIGS } from '@/data/tools';
import {
  buildPageAlternates,
  INDEXED_LOCALES,
  INDEXED_NON_DEFAULT_LOCALES,
  isIndexedLocale,
  LOCALE_META,
  SUPPORTED_LOCALES,
  type HreflangAlternate,
  type LocaleMeta,
  type LocaleUiStrings,
  type NonDefaultLocale,
  type SupportedLocale,
} from '@/i18n/locales';
import {
  buildLocalizedToolConfig,
  buildTier1LocalizedTools,
  isTier1LocalizedTool,
  TIER1_FLAGSHIP_TOOL_SLUGS,
  type LocalizedToolEntry,
} from '@/i18n/flagship-tools';

export {
  buildLocalizedToolConfig,
  buildPageAlternates,
  INDEXED_LOCALES,
  INDEXED_NON_DEFAULT_LOCALES,
  isIndexedLocale,
  isTier1LocalizedTool,
  LOCALE_META,
  SUPPORTED_LOCALES,
  TIER1_FLAGSHIP_TOOL_SLUGS,
};
export type { HreflangAlternate, LocaleMeta, LocaleUiStrings, LocalizedToolEntry, NonDefaultLocale, SupportedLocale };

/**
 * 150 Tier-1 indexable multilingual tool pages (15 flagship tools × 10 core indexed locales).
 * All remaining tools and secondary locales stay live and usable for visitors with
 * `noindex, follow` to preserve crawl budget and prevent Scaled Content Abuse.
 */
export const LOCALIZED_TOOLS: LocalizedToolEntry[] = buildTier1LocalizedTools(LIVE_TOOL_CONFIGS);

export function getLocalizedToolPath(
  locale: SupportedLocale,
  tool: Pick<ToolConfig, 'slug' | 'category'>
): string {
  const base = getToolUrl(tool);
  return locale === 'en' ? base : `/${locale}${base}`;
}

/**
 * Returns bidirectional 11-language hreflang alternates (en + 10 core indexed locales)
 * for Tier-1 indexable tools. Returns empty array for Tier-2 tools so Google never sees
 * hreflang tags pointing to noindex URLs.
 */
export function getToolAlternates(tool: Pick<ToolConfig, 'slug' | 'category'>): HreflangAlternate[] {
  if (!isTier1LocalizedTool(tool.slug)) return [];
  return buildPageAlternates(getToolUrl(tool), INDEXED_LOCALES);
}
