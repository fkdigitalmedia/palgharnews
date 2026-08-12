import { getPublishedArticles, getCategories, getAuthors } from '../db/supabase';
import { getSEOSettings } from '../db/seoSettings';
import { normalizeCanonicalUrl } from './config';
import { revalidatePath } from 'next/cache';

export const STATIC_PAGES = [
  '',
  '/about',
  '/contact',
  '/editorial-policy',
  '/corrections-policy',
  '/privacy-policy',
  '/terms',
  '/disclaimer',
  '/cookie-policy',
  '/latest',
  '/trending',
];

export function escapeXml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates primary sitemap XML (or sitemap index if article volume is large)
 */
export async function buildMainSitemapXml(): Promise<string> {
  const settings = await getSEOSettings();
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  const [articles, categories, authors] = await Promise.all([
    getPublishedArticles(),
    getCategories(),
    getAuthors(),
  ]);

  // Filter out any non-published or deleted items
  const validArticles = articles.filter(
    (a) => a.status === 'PUBLISHED' && !a.deleted_at
  );
  const activeCategories = categories.filter((c) => c.is_active);
  const activeAuthors = authors.filter((a) => a.is_active);

  const xmlEntries: string[] = [];

  // Static Pages
  STATIC_PAGES.forEach((path) => {
    xmlEntries.push(`
    <url>
      <loc>${normalizeCanonicalUrl(path, baseUrl)}</loc>
      <changefreq>daily</changefreq>
      <priority>${path === '' ? '1.0' : '0.6'}</priority>
    </url>`);
  });

  // Active Categories
  activeCategories.forEach((cat) => {
    xmlEntries.push(`
    <url>
      <loc>${normalizeCanonicalUrl(`/category/${cat.slug}`, baseUrl)}</loc>
      <changefreq>hourly</changefreq>
      <priority>0.8</priority>
    </url>`);
  });

  // Active Authors
  activeAuthors.forEach((auth) => {
    xmlEntries.push(`
    <url>
      <loc>${normalizeCanonicalUrl(`/author/${auth.slug}`, baseUrl)}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.5</priority>
    </url>`);
  });

  // Published Articles
  validArticles.forEach((art) => {
    const lastModDate = new Date(
      art.updated_at || art.published_at || art.created_at
    ).toISOString();
    const pubDate = new Date(art.published_at || art.created_at).toISOString();

    xmlEntries.push(`
    <url>
      <loc>${normalizeCanonicalUrl(`/news/${art.slug}`, baseUrl)}</loc>
      <lastmod>${lastModDate}</lastmod>
      <changefreq>never</changefreq>
      <priority>0.9</priority>
      <news:news>
        <news:publication>
          <news:name>${escapeXml(settings.site_title)}</news:name>
          <news:language>en</news:language>
        </news:publication>
        <news:publication_date>${pubDate}</news:publication_date>
        <news:title>${escapeXml(art.title)}</news:title>
      </news:news>
    </url>`);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${xmlEntries.join('')}
</urlset>`;
}

/**
 * Revalidate Sitemap & affected pages when publishing/editing articles (Section 13)
 */
export async function revalidateSitemapAndPages(paths: string[] = []) {
  try {
    revalidatePath('/sitemap.xml');
    revalidatePath('/sitemap-index.xml');
    revalidatePath('/rss.xml');
    revalidatePath('/');
    paths.forEach((p) => {
      if (p) revalidatePath(p);
    });
  } catch (err) {
    console.error('Error revalidating sitemap routes:', err);
  }
}
