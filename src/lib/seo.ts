export const SITE_NAME = 'ToolsFlash';
export const SITE_TAGLINE = 'Everyday tools, one place.';
export const SITE_MISSION =
  'ToolsFlash brings the everyday tools people need together in one fast, free place, so you can finish common tasks quickly and privately in your browser, without installing software or signing up.';
export const SITE_SHORT_MISSION =
  'Fast, simple, and private everyday tools that run in your browser — free, with no installs or signup.';
export const DEFAULT_SITE_URL = 'https://toolsflash.org';
export const DEFAULT_OG_IMAGE_PATH = '/images/toolsflash-og.png';
export const CONTACT_EMAIL = 'azamwaseem44@gmail.com';
export const CONTACT_PHONE = '03125818173';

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

export function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = getSiteUrl();
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${normalized}`;
}

export function buildCanonicalUrl(pathname: string): string {
  const base = getSiteUrl();
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${normalized === '/' ? '/' : normalized.replace(/\/+$/, '')}`;
}

/**
 * Derives 16:9, 4:3, and 1:1 image URLs for Google Rich Results when the cover image
 * follows the ToolsFlash WebP optimizer naming convention (`<slug>.webp`).
 */
export function buildMultiRatioImageUrls(imageUrl?: string): string[] {
  const fallback = resolveAbsoluteUrl(DEFAULT_OG_IMAGE_PATH);
  if (!imageUrl || !imageUrl.trim()) return [fallback];

  const primary = resolveAbsoluteUrl(imageUrl.trim());
  if (/\/images\/blog\/[^/]+\.webp$/i.test(primary) && !/-(4x3|1x1|\d+w)\.webp$/i.test(primary)) {
    const base = primary.replace(/\.webp$/i, '');
    return [primary, `${base}-4x3.webp`, `${base}-1x1.webp`];
  }
  return [primary];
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

export function buildOrganizationSchema(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    legalName: 'ToolsFlash (toolsflash.org)',
    alternateName: ['Tools Flash', 'ToolsFlash.org', 'toolsflash'],
    identifier: 'toolsflash.org',
    foundingDate: '2026',
    slogan: SITE_TAGLINE,
    knowsAbout: [
      'Client-Side PDF Processing',
      'Browser Image Compression and Animated GIF Creation',
      'FFmpeg WebAssembly Audio and Video Tools',
      'Browser-Based OCR',
      'WHO Child Growth Monitoring',
      'Educational Legal Cost and Family Budgeting Calculators',
      'Astrological and Lunar Calendar Calculations',
      'AI Token and LLM API Cost Estimation',
      'Online Financial and Scientific Calculators',
      'Privacy-First Web Utilities',
    ],
    description: SITE_MISSION,
    disambiguatingDescription:
      'Official ToolsFlash.org (https://toolsflash.org), an independent open-web platform founded by Khizar Ahmad offering 66 client-side browser utilities in 21 languages and original human-written guides; unaffiliated with toolsflash.com or other similarly named domains.',
    url: siteUrl,
    brand: {
      '@type': 'Brand',
      name: 'ToolsFlash.org',
      url: siteUrl,
    },
    founder: {
      '@type': 'Person',
      '@id': `${siteUrl}/blog/author/khizar#person`,
      name: 'Khizar Ahmad',
      url: `${siteUrl}/blog/author/khizar`,
      sameAs: ['https://github.com/itskhizar', 'https://khizarahmad.com'],
    },
    sameAs: ['https://github.com/itskhizar/toolsflash'],
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/favicon-192x192.png`,
      width: 192,
      height: 192,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      telephone: CONTACT_PHONE,
      url: `${siteUrl}/contact`,
      availableLanguage: [
        'en',
        'es',
        'zh-Hans',
        'hi',
        'ar',
        'pt',
        'ur',
        'tr',
        'tl',
        'id',
        'fr',
        'de',
        'ja',
        'ko',
        'ru',
        'vi',
        'th',
        'it',
        'bn',
        'pl',
        'ms',
      ],
    },
  };
}

export interface ItemListEntry {
  name: string;
  url: string;
  description?: string;
}

export function buildItemListSchema(opts: {
  name: string;
  description: string;
  url: string;
  items: ItemListEntry[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: opts.name,
    description: opts.description,
    url: resolveAbsoluteUrl(opts.url),
    itemListElement: opts.items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: resolveAbsoluteUrl(item.url),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function buildCollectionPageSchema(opts: {
  name: string;
  description: string;
  url: string;
  image?: string;
  dateModified?: string;
  speakableSelectors?: string[];
}): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const resolvedUrl = resolveAbsoluteUrl(opts.url);
  const selectors = (opts.speakableSelectors || []).map((s) => s.trim()).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${resolvedUrl}#collection`,
    name: opts.name,
    description: opts.description,
    url: resolvedUrl,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@id': `${siteUrl}/#organization`,
    },
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.image ? { primaryImageOfPage: resolveAbsoluteUrl(opts.image) } : {}),
    ...(selectors.length > 0
      ? {
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: selectors,
          },
        }
      : {}),
  };
}

export function buildWebPageSchema(opts: {
  name: string;
  description: string;
  url: string;
  inLanguage?: string;
  pageType?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  mainEntityId?: string;
  speakableSelectors?: string[];
  dateModified?: string;
  image?: string;
}): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const resolvedUrl = resolveAbsoluteUrl(opts.url);
  const selectors = (opts.speakableSelectors || []).map((s) => s.trim()).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': opts.pageType || 'WebPage',
    '@id': `${resolvedUrl}#webpage`,
    name: opts.name,
    description: opts.description,
    url: resolvedUrl,
    inLanguage: opts.inLanguage || 'en-US',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@id': `${siteUrl}/#organization`,
    },
    ...(opts.mainEntityId ? { mainEntity: { '@id': opts.mainEntityId } } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.image ? { primaryImageOfPage: resolveAbsoluteUrl(opts.image) } : {}),
    ...(selectors.length > 0
      ? {
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: selectors,
          },
        }
      : {}),
  };
}

export function buildProfilePageSchema(opts: {
  name: string;
  description: string;
  url: string;
  sameAs?: string[];
}): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const resolvedUrl = resolveAbsoluteUrl(opts.url);
  const links = (opts.sameAs || []).map((s) => s.trim()).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${resolvedUrl}#profilepage`,
    name: opts.name,
    description: opts.description,
    url: resolvedUrl,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    mainEntity: {
      '@type': 'Person',
      '@id': `${resolvedUrl}#person`,
      name: opts.name,
      url: resolvedUrl,
      worksFor: {
        '@id': `${siteUrl}/#organization`,
      },
      ...(links.length > 0 ? { sameAs: links } : {}),
    },
  };
}

export function buildDefinedTermSetSchema(opts: {
  name: string;
  description: string;
  url: string;
  inLanguage?: string;
  terms: { term: string; definition: string }[];
}): Record<string, unknown> {
  const resolvedUrl = resolveAbsoluteUrl(opts.url);
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${resolvedUrl}#glossary`,
    name: opts.name,
    description: opts.description,
    url: `${resolvedUrl}#key-terms`,
    inLanguage: opts.inLanguage || 'en-US',
    hasDefinedTerm: opts.terms.map((item) => ({
      '@type': 'DefinedTerm',
      name: item.term,
      description: item.definition,
      inDefinedTermSet: `${resolvedUrl}#glossary`,
    })),
  };
}

export function buildSoftwareApplicationSchema(opts: {
  name: string;
  description: string;
  url: string;
  category: string;
  applicationCategory?: string;
  image?: string;
  featureList?: string[];
  inLanguage?: string;
  keywords?: string[];
  softwareVersion?: string;
  aboutEntities?: string[];
  mentions?: string[];
  dateModified?: string;
}): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const cleanFeatures = (opts.featureList || []).map((f) => f.trim()).filter(Boolean);
  const uniqueKeywords = Array.from(
    new Set((opts.keywords || []).map((k) => k.trim()).filter(Boolean))
  );
  const cleanAbout = Array.from(
    new Set((opts.aboutEntities || []).map((a) => a.trim()).filter(Boolean))
  ).slice(0, 6);
  const cleanMentions = Array.from(
    new Set((opts.mentions || []).map((m) => m.trim()).filter(Boolean))
  ).slice(0, 10);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${opts.url}#webapp`,
    name: `${opts.name} — ${SITE_NAME}`,
    description: opts.description,
    url: opts.url,
    inLanguage: opts.inLanguage || 'en-US',
    softwareVersion: opts.softwareVersion || '1.0',
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    isAccessibleForFree: true,
    image: resolveAbsoluteUrl(opts.image || DEFAULT_OG_IMAGE_PATH),
    applicationCategory: opts.applicationCategory || 'UtilitiesApplication',
    applicationSubCategory: opts.category,
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    permissions: 'No account or server file upload required',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    ...(cleanAbout.length > 0
      ? {
          about: cleanAbout.map((term) => ({
            '@type': 'Thing',
            name: term,
          })),
        }
      : {}),
    ...(cleanMentions.length > 0
      ? {
          mentions: cleanMentions.map((term) => ({
            '@type': 'Thing',
            name: term,
          })),
        }
      : {}),
    ...(cleanFeatures.length > 0 ? { featureList: cleanFeatures } : {}),
    ...(uniqueKeywords.length > 0 ? { keywords: uniqueKeywords.join(', ') } : {}),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@id': `${siteUrl}/#organization`,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: SITE_NAME,
      url: siteUrl,
    },
  };
}

/**
 * Extracts ordered workflow steps from the first clean `<ol><li>` list inside article HTML
 * so tutorials automatically emit valid `HowTo` JSON-LD matching visible page copy.
 */
export function extractHowToStepsFromHtml(html: string): string[] {
  if (!html) return [];
  const olMatch = html.match(/<ol[^>]*>([\s\S]*?)<\/ol>/i);
  if (!olMatch) return [];
  const steps: string[] = [];
  for (const li of olMatch[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
    const clean = li[1]
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&rsquo;|&#39;/g, "'")
      .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
      .replace(/&mdash;|&ndash;/g, '—')
      .replace(/&times;/g, '×')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (clean.length >= 15) steps.push(clean);
  }
  return steps.length >= 2 && steps.length <= 10 ? steps : [];
}

export function buildHowToSchema(opts: {
  name: string;
  description: string;
  steps: string[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: opts.name.toLowerCase().startsWith('how to') ? opts.name : `How to use ${opts.name}`,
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
  images?: string[];
  publishedTime: string;
  modifiedTime?: string;
  authorName: string;
  authorUrl?: string;
  keywords?: string[];
  wordCount?: number;
  articleSection?: string;
  aboutEntities?: { name: string; url?: string }[];
  mentionTerms?: string[];
  speakableSelectors?: string[];
}): Record<string, unknown> {
  const imageList =
    opts.images && opts.images.length > 0
      ? opts.images.map(resolveAbsoluteUrl)
      : buildMultiRatioImageUrls(opts.image);

  const uniqueKeywords = Array.from(
    new Set((opts.keywords || []).map((k) => k.trim()).filter(Boolean))
  );
  const aboutNodes = (opts.aboutEntities || [])
    .filter((e) => e && e.name && e.name.trim().length > 0)
    .slice(0, 4)
    .map((e) => ({
      '@type': 'Thing',
      name: e.name.trim(),
      ...(e.url ? { url: resolveAbsoluteUrl(e.url) } : {}),
    }));
  const mentionNodes = Array.from(
    new Set((opts.mentionTerms || []).map((m) => m.trim()).filter(Boolean))
  )
    .slice(0, 8)
    .map((term) => ({
      '@type': 'Thing',
      name: term,
    }));
  const speakableSelectors = (opts.speakableSelectors || []).map((s) => s.trim()).filter(Boolean);

  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.title,
    description: opts.description,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': opts.url,
    },
    image: imageList,
    datePublished: opts.publishedTime,
    dateModified: opts.modifiedTime || opts.publishedTime,
    ...(opts.articleSection ? { articleSection: opts.articleSection } : {}),
    ...(typeof opts.wordCount === 'number' && opts.wordCount > 0 ? { wordCount: opts.wordCount } : {}),
    ...(uniqueKeywords.length > 0 ? { keywords: uniqueKeywords.join(', ') } : {}),
    ...(aboutNodes.length > 0 ? { about: aboutNodes } : {}),
    ...(mentionNodes.length > 0 ? { mentions: mentionNodes } : {}),
    author: {
      '@type': 'Person',
      name: opts.authorName,
      ...(opts.authorUrl ? { url: resolveAbsoluteUrl(opts.authorUrl) } : {}),
      worksFor: {
        '@id': `${siteUrl}/#organization`,
      },
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: SITE_NAME,
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/favicon-192x192.png`,
        width: 192,
        height: 192,
      },
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector:
        speakableSelectors.length > 0
          ? speakableSelectors
          : ['h1', '.prose-content > p:first-of-type'],
    },
  };
}

export function buildWebsiteSchema(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'ToolsFlash.org',
    alternateName: ['ToolsFlash', 'Tools Flash', 'toolsflash.org'],
    disambiguatingDescription:
      'Official ToolsFlash.org by Khizar Ahmad — 66 local browser tools in 21 languages and 24 practical tutorials (unaffiliated with toolsflash.com).',
    url: siteUrl,
    inLanguage: 'en-US',
    description: SITE_MISSION,
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/tools?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
