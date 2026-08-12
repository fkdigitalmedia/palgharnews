/**
 * SEO Configuration & Utility Helpers
 * Section 3 & Section 5 & Section 6 implementation
 */

export const DEFAULT_PRODUCTION_DOMAIN = 'https://palgharkhabar.com';

/**
 * Normalizes a URL or path to a clean canonical production URL.
 * Prevents localhost, preview URLs, query strings, duplicate slashes, and incorrect protocols.
 */
export function normalizeCanonicalUrl(
  pathOrUrl: string,
  baseUrl: string = DEFAULT_PRODUCTION_DOMAIN
): string {
  if (!pathOrUrl) {
    pathOrUrl = '/';
  }

  // 1. Ensure clean base URL without trailing slash
  let cleanBase = baseUrl.trim();
  if (cleanBase.endsWith('/')) {
    cleanBase = cleanBase.slice(0, -1);
  }
  // Enforce https if http specified
  if (cleanBase.startsWith('http://') && !cleanBase.includes('localhost')) {
    cleanBase = cleanBase.replace('http://', 'https://');
  }

  // If pathOrUrl is an absolute URL, check if it contains localhost/preview domains and sanitize
  let relativePath = pathOrUrl;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    try {
      const parsed = new URL(pathOrUrl);
      relativePath = parsed.pathname;
    } catch {
      relativePath = '/';
    }
  }

  // 2. Remove query parameters & hash fragments for canonical URLs
  if (relativePath.includes('?')) {
    relativePath = relativePath.split('?')[0];
  }
  if (relativePath.includes('#')) {
    relativePath = relativePath.split('#')[0];
  }

  // 3. Remove duplicate slashes (e.g. //news//my-slug -> /news/my-slug)
  relativePath = relativePath.replace(/\/+/g, '/');

  // 4. Ensure leading slash
  if (!relativePath.startsWith('/')) {
    relativePath = '/' + relativePath;
  }

  // 5. Trim trailing slash except for root '/'
  if (relativePath.length > 1 && relativePath.endsWith('/')) {
    relativePath = relativePath.slice(0, -1);
  }

  return `${cleanBase}${relativePath === '/' ? '' : relativePath}`;
}

/**
 * Formats meta titles using admin configured templates.
 * Intelligently prevents excessively long titles by omitting or truncating redundant site names.
 */
export function formatTitle(
  template: string,
  replacements: Record<string, string>,
  siteName: string = 'Palghar Khabar',
  maxLen: number = 65
): string {
  let result = template || '{article_title} | {site_name}';

  // Perform replacements
  Object.entries(replacements).forEach(([key, val]) => {
    const placeholder = `{${key}}`;
    result = result.replace(new RegExp(placeholder, 'g'), val || '');
  });

  result = result.replace(/\{site_name\}/g, siteName);

  // Clean up any double spaces or dangling separators
  result = result.replace(/\s+/g, ' ').trim();
  result = result.replace(/\s*\|\s*$/, '').trim();

  // If resulting title is excessively long (> maxLen), try omitting " | Site Name" first
  if (result.length > maxLen && result.includes(` | ${siteName}`)) {
    const withoutSite = result.replace(` | ${siteName}`, '').trim();
    if (withoutSite.length <= maxLen) {
      return withoutSite;
    }
  }

  // If still too long, perform clean character truncation
  if (result.length > maxLen) {
    return result.slice(0, maxLen - 3).trim() + '...';
  }

  return result;
}

/**
 * Sanitizes and truncates meta descriptions cleanly.
 */
export function formatMetaDescription(
  text?: string,
  fallback?: string,
  maxLen: number = 160
): string {
  const source = text && text.trim().length > 0 ? text : fallback || '';
  // Strip HTML tags if present
  const clean = source.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

  if (clean.length > maxLen) {
    return clean.slice(0, maxLen - 3).trim() + '...';
  }
  return clean;
}
