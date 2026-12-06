import { getSiteUrl } from '@/lib/seo';

export interface CloudflarePurgeResult {
  configured: boolean;
  success: boolean;
  purgedUrls: string[];
  message: string;
}

/**
 * Purges specific site paths from Cloudflare's edge cache when CLOUDFLARE_ZONE_ID
 * and CLOUDFLARE_API_TOKEN are configured. Safe no-op in local development.
 */
export async function purgeCloudflarePaths(paths: string[]): Promise<CloudflarePurgeResult> {
  const zoneId =
    process.env.CLOUDFLARE_ZONE_ID ||
    (typeof import.meta !== 'undefined' && import.meta.env?.CLOUDFLARE_ZONE_ID) ||
    '';
  const apiToken =
    process.env.CLOUDFLARE_API_TOKEN ||
    (typeof import.meta !== 'undefined' && import.meta.env?.CLOUDFLARE_API_TOKEN) ||
    '';

  const siteUrl = getSiteUrl();
  const urls = Array.from(
    new Set(
      paths.map((p) => {
        if (p.startsWith('http://') || p.startsWith('https://')) return p;
        return `${siteUrl}${p.startsWith('/') ? p : `/${p}`}`;
      })
    )
  );

  if (!zoneId || !apiToken) {
    return {
      configured: false,
      success: false,
      purgedUrls: urls,
      message: 'Cloudflare credentials not configured (set CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN).',
    };
  }

  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ files: urls }),
    });

    const data = (await res.json()) as { success?: boolean; errors?: { message?: string }[] };
    if (!res.ok || !data.success) {
      const errMsg = data.errors?.[0]?.message || `HTTP ${res.status}`;
      return {
        configured: true,
        success: false,
        purgedUrls: urls,
        message: `Cloudflare purge failed: ${errMsg}`,
      };
    }

    return {
      configured: true,
      success: true,
      purgedUrls: urls,
      message: `Purged ${urls.length} URL(s) from Cloudflare cache.`,
    };
  } catch (err) {
    return {
      configured: true,
      success: false,
      purgedUrls: urls,
      message: err instanceof Error ? err.message : 'Network error contacting Cloudflare.',
    };
  }
}
