import { NextResponse } from 'next/server';
import { fetchFeed } from '@/lib/fetcher/feedService';
import { validateUrlForSSRF } from '@/lib/security/ssrfGuard';
import { Source } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const { url, source_type = 'RSS' } = await req.json();

    if (!url) {
      return NextResponse.json({ success: false, error: 'Feed URL is required.' }, { status: 400 });
    }

    // SSRF Validation
    const validation = validateUrlForSSRF(url);
    if (!validation.allowed) {
      return NextResponse.json({ success: false, error: `SSRF Blocked: ${validation.reason}` }, { status: 400 });
    }

    const dummySource: Source = {
      id: 'test-src-temp',
      name: 'Test Channel',
      website_url: url,
      rss_url: url,
      source_type: source_type as any,
      language: 'en',
      country: 'IN',
      is_active: true,
      fetch_interval_minutes: 15,
      attribution_text: 'Test Attribution',
      ai_enabled: false,
      auto_publish_enabled: false,
    };

    // 0 Database Writes during Test Feed!
    const items = await fetchFeed(dummySource);

    return NextResponse.json({
      success: true,
      feedTitle: `Feed Preview (${items.length} items found)`,
      itemCount: items.length,
      detectedFormat: source_type,
      previewItems: items.slice(0, 5).map((item) => ({
        title: item.title,
        url: item.url,
        publishedAt: item.publishedAt,
        imageUrl: item.imageUrl,
        author: item.author,
      })),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
