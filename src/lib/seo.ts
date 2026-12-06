export const SITE_NAME = 'ToolsFlash';
export const DEFAULT_SITE_URL = 'https://toolsflash.org';

export function getSiteUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.PUBLIC_SITE_URL as string | undefined)
      : undefined;
  if (typeof envUrl === 'string' && envUrl.trim().length > 0) {
    return envUrl.replace(/\/+$/, '');
  }
  return DEFAULT_SITE_URL;
}

export function buildCanonicalUrl(pathname: string): string {
  const base = getSiteUrl();
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${normalized === '/' ? '/' : normalized.replace(/\/+$/, '')}`;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : buildCanonicalUrl(item.url),
    })),
  };
}

export function buildSoftwareApplicationSchema(opts: {
  name: string;
  description: string;
  url: string;
  category: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${opts.name} — ${SITE_NAME}`,
    description: opts.description,
    url: opts.url,
    applicationCategory: 'UtilitiesApplication',
    applicationSubCategory: opts.category,
    operatingSystem: 'Any (Web Browser)',
    browserRequirements: 'Requires JavaScript. Runs 100% locally in your browser.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
  };
}

export function buildHowToSchema(opts: {
  name: string;
  description: string;
  steps: string[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to use ${opts.name}`,
    description: opts.description,
    step: opts.steps.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `Step ${index + 1}`,
      text,
    })),
  };
}

export function buildFaqSchema(items: { q: string; a: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildArticleSchema(opts: {
  title: string;
  description: string;
  url: string;
  image?: string;
  publishedTime: string;
  modifiedTime?: string;
  authorName: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': opts.url,
    },
    image: opts.image || `${getSiteUrl()}/og-default.svg`,
    datePublished: opts.publishedTime,
    dateModified: opts.modifiedTime || opts.publishedTime,
    author: {
      '@type': 'Person',
      name: opts.authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: getSiteUrl(),
      logo: {
        '@type': 'ImageObject',
        url: `${getSiteUrl()}/favicon.svg`,
      },
    },
  };
}

export function buildWebsiteSchema(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: siteUrl,
    description:
      'Free, fast, privacy-first browser tools for PDFs, images, QR codes, and text. Files never leave your device.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/tools?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
