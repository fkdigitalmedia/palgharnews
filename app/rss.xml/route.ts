import { getPublishedArticles } from '@/lib/db/supabase';
import { getSEOSettings } from '@/lib/db/seoSettings';
import { normalizeCanonicalUrl } from '@/lib/seo/config';
import { escapeXml } from '@/lib/seo/sitemapBuilder';

export async function GET() {
  const settings = await getSEOSettings();

  if (!settings.rss_enabled) {
    return new Response('RSS Feed is disabled by administrator.', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const articles = await getPublishedArticles();

  const validArticles = articles.filter(
    (a) => a.status === 'PUBLISHED' && !a.deleted_at
  );

  const itemsXml = validArticles
    .map((art) => {
      const articleUrl = normalizeCanonicalUrl(`/news/${art.slug}`, baseUrl);
      const pubDate = new Date(art.published_at || art.created_at).toUTCString();
      const mediaTag = art.featured_image
        ? `<enclosure url="${escapeXml(art.featured_image)}" type="image/jpeg" length="0" />`
        : '';

      return `
    <item>
      <title>${escapeXml(art.title)}</title>
      <link>${articleUrl}</link>
      <guid isPermaLink="true">${articleUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(art.excerpt || art.meta_description || art.title)}</description>
      <category>${escapeXml(art.category_name || 'News')}</category>
      <author>${escapeXml(art.author_name || settings.organization_name)}</author>
      ${mediaTag}
    </item>`;
    })
    .join('');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(settings.site_title)} | Latest News Feed</title>
    <link>${baseUrl}</link>
    <description>${escapeXml(settings.site_description)}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=1800, stale-while-revalidate',
    },
  });
}
