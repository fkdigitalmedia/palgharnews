import { getCategoryBySlug, getPublishedArticles } from '@/lib/db/supabase';
import { getSEOSettings } from '@/lib/db/seoSettings';
import { normalizeCanonicalUrl } from '@/lib/seo/config';
import { escapeXml } from '@/lib/seo/sitemapBuilder';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function GET(req: Request, { params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category || !category.is_active) {
    return new Response('Category not found or inactive.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  const settings = await getSEOSettings();
  if (!settings.rss_enabled) {
    return new Response('RSS feeds disabled.', {
      status: 403,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  const allArticles = await getPublishedArticles();
  const categoryArticles = allArticles.filter(
    (a) =>
      a.status === 'PUBLISHED' &&
      !a.deleted_at &&
      (a.category_id === category.id || a.category_slug === category.slug)
  );

  // Section 15 Requirement: Only generate if category has sufficient content
  if (categoryArticles.length === 0) {
    return new Response('Category RSS feed is empty.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  const itemsXml = categoryArticles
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
      <category>${escapeXml(category.name)}</category>
      <author>${escapeXml(art.author_name || settings.organization_name)}</author>
      ${mediaTag}
    </item>`;
    })
    .join('');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(category.name)} News | ${escapeXml(settings.site_title)}</title>
    <link>${normalizeCanonicalUrl(`/category/${category.slug}`, baseUrl)}</link>
    <description>Latest ${escapeXml(category.name)} news and updates from ${escapeXml(settings.site_title)}.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/category/${category.slug}/rss" rel="self" type="application/rss+xml"/>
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
