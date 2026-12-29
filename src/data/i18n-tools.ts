import type { ToolConfig } from '@/lib/tool-types';
import { getToolUrl } from '@/lib/tool-types';
import { LIVE_TOOL_CONFIGS } from '@/data/tools';
import {
  buildPageAlternates,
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
  isTier1LocalizedTool,
  LOCALE_META,
  SUPPORTED_LOCALES,
  TIER1_FLAGSHIP_TOOL_SLUGS,
};
export type { HreflangAlternate, LocaleMeta, LocaleUiStrings, LocalizedToolEntry, NonDefaultLocale, SupportedLocale };

/**
 * 300 Tier-1 indexable multilingual tool pages (15 flagship tools × 20 global locales).
 * All remaining 42 live tools are also rendered natively in all 20 languages via
 * `src/pages/[lang]/[category]/[tool].astro` with `noindex, follow` to preserve crawl budget.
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
 * Returns full 21-language bidirectional hreflang alternates for Tier-1 indexable tools.
 * Returns empty array for Tier-2 tools so Google only receives hreflang clusters for
 * indexable flagship pages.
 */
export function getToolAlternates(tool: Pick<ToolConfig, 'slug' | 'category'>): HreflangAlternate[] {
  if (!isTier1LocalizedTool(tool.slug)) return [];
  return buildPageAlternates(getToolUrl(tool), SUPPORTED_LOCALES);
}
