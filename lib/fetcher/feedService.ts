import Parser from 'rss-parser';
import { fetchWithSSRFProtection } from '../security/ssrfGuard';
import { sanitizeArticleHtml } from '../security/sanitizer';
import { Source } from '../types';

const rssParser = new Parser({
  customFields: {
    item: ['media:content', 'media:thumbnail', 'content:encoded', 'enclosure'],
  },
});

export interface NormalizedFeedItem {
  sourceId: string;
  externalId?: string;
  title: string;
  description: string;
  content: string;
  url: string;
  publishedAt: string;
  author: string;
  imageUrl?: string;
  rawData: Record<string, any>;
}

// In-memory rate limiting map for manual fetch triggers
const lastFetchTimestamps = new Map<string, number>();

export async function fetchFeed(source: Source): Promise<NormalizedFeedItem[]> {
  const targetUrl = source.rss_url || source.api_url || source.website_url;
  if (!targetUrl) {
    throw new Error(`Source "${source.name}" has no feed URL configured.`);
  }

  // Rate Limiting Protection: Prevent repeat fetch requests within 5 seconds for same source
  const now = Date.now();
  const lastFetch = lastFetchTimestamps.get(source.id) || 0;
  if (now - lastFetch < 5000) {
    throw new Error('Rate limit hit: Please wait 5 seconds before triggering another manual fetch for this source.');
  }
  lastFetchTimestamps.set(source.id, now);

  // 1. Fetch feed server-side with SSRF protection
  const response = await fetchWithSSRFProtection(targetUrl, {
    timeoutMs: 10000,
    maxSizeBytes: 5 * 1024 * 1024,
    maxRedirects: 3,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} received from feed server.`);
  }

  const rawXml = await response.text();

  // 2. Parse RSS 2.0 / Atom
  const feed = await rssParser.parseString(rawXml);
  const normalizedItems: NormalizedFeedItem[] = [];

  for (const item of feed.items || []) {
    const itemUrl = item.link || item.guid;
    if (!itemUrl) continue;

    let imageUrl: string | undefined = undefined;
    if (item.enclosure?.url) {
      imageUrl = item.enclosure.url;
    } else if ((item as any)['media:content']?.['$']?.url) {
      imageUrl = (item as any)['media:content']['$'].url;
    } else if ((item as any)['media:thumbnail']?.['$']?.url) {
      imageUrl = (item as any)['media:thumbnail']['$'].url;
    }

    const description = sanitizeArticleHtml(item.contentSnippet || item.summary || item.content || '');
    const content = sanitizeArticleHtml((item as any)['content:encoded'] || item.content || description);

    normalizedItems.push({
      sourceId: source.id,
      externalId: item.guid || (item as any).id || itemUrl,
      title: item.title ? item.title.trim() : 'Untitled News Item',
      description,
      content,
      url: itemUrl.trim(),
      publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
      author: (item as any).creator || (item as any).author || source.name,
      imageUrl,
      rawData: {
        guid: item.guid,
        categories: item.categories,
        pubDate: item.pubDate,
      },
    });
  }

  return normalizedItems;
}
