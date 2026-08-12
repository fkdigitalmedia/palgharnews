import { getArticlesByCategory, getCategories } from '@/lib/db/supabase';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function GET(req: Request, { params }: Props) {
  const { slug } = await params;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === slug);
  const articles = await getArticlesByCategory(slug);

  const catName = cat?.name || slug;

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Palghar Khabar | ${escapeXml(catName)} News</title>
    <link>${baseUrl}/category/${slug}</link>
    <description>Latest verified news coverage in ${escapeXml(catName)}.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/category/${slug}/rss.xml" rel="self" type="application/rss+xml"/>
    ${articles
      .map(
        (art) => `
    <item>
      <title>${escapeXml(art.title)}</title>
      <link>${baseUrl}/news/${art.slug}</link>
      <guid isPermaLink="true">${baseUrl}/news/${art.slug}</guid>
      <pubDate>${new Date(art.published_at || art.created_at).toUTCString()}</pubDate>
      <description>${escapeXml(art.excerpt)}</description>
      <category>${escapeXml(catName)}</category>
      <author>${escapeXml(art.author_name || 'Palghar News Desk')}</author>
    </item>`
      )
      .join('')}
  </channel>
</rss>`;

  return new Response(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=1800, stale-while-revalidate',
    },
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
