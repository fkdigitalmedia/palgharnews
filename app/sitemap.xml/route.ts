import { buildMainSitemapXml } from '@/lib/seo/sitemapBuilder';

export async function GET() {
  const xml = await buildMainSitemapXml();

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
