import { getSEOSettings } from '@/lib/db/seoSettings';
import { normalizeCanonicalUrl } from '@/lib/seo/config';

export async function GET() {
  const settings = await getSEOSettings();
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const now = new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${normalizeCanonicalUrl('/sitemap.xml', baseUrl)}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
