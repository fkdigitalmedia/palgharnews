import Parser from 'rss-parser';
import { fetchWithSSRFProtection } from '../security/ssrfGuard';
import { sanitizeArticleHtml } from '../security/sanitizer';
import { Source, SourceFeedItem } from '../types';

const parser = new Parser({
  customFields: {
    item: ['media:content', 'media:thumbnail', 'content:encoded', 'enclosure'],
  },
});

export interface ParsedFeedItem {
  external_id?: string;
  external_url: string;
  title: string;
  description: string;
  content: string;
  pub_date?: string;
  author?: string;
  image_url?: string;
}

export async function fetchAndParseFeed(source: Source): Promise<ParsedFeedItem[]> {
  const targetUrl = source.rss_url || source.api_url || source.website_url;
  if (!targetUrl) {
    throw new Error(`Source "${source.name}" has no valid feed URL configured.`);
  }

  // 1. Fetch feed with SSRF protection
  const response = await fetchWithSSRFProtection(targetUrl, {
    timeoutMs: 12000,
    maxSizeBytes: 5 * 1024 * 1024,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch feed from ${targetUrl}: HTTP ${response.status} ${response.statusText}`);
  }

  const rawText = await response.text();

  // 2. Parse RSS / Atom
  if (source.source_type === 'RSS' || source.source_type === 'ATOM' || rawText.trim().startsWith('<')) {
    const feed = await parser.parseString(rawText);
    const parsedItems: ParsedFeedItem[] = [];

    for (const item of feed.items || []) {
      const external_url = item.link || item.guid;
      if (!external_url) continue;

      // Extract best image candidate
      let image_url: string | undefined = undefined;
      if (item.enclosure?.url) {
        image_url = item.enclosure.url;
      } else if ((item as any)['media:content']?.['$']?.url) {
        image_url = (item as any)['media:content']['$'].url;
      } else if ((item as any)['media:thumbnail']?.['$']?.url) {
        image_url = (item as any)['media:thumbnail']['$'].url;
      }

      const description = sanitizeArticleHtml(item.contentSnippet || item.summary || item.content || '');
      const content = sanitizeArticleHtml((item as any)['content:encoded'] || item.content || description);

      parsedItems.push({
        external_id: item.guid || (item as any).id || external_url,
        external_url,
        title: item.title ? item.title.trim() : 'Untitled News Item',
        description,
        content,
        pub_date: item.pubDate || item.isoDate || new Date().toISOString(),
        author: (item as any).creator || (item as any).author || source.name,
        image_url,
      });
    }
    return parsedItems;
  }

  // 3. Parse JSON API Feed fallback
  try {
    const jsonData = JSON.parse(rawText);
    const itemsArray = Array.isArray(jsonData) ? jsonData : jsonData.articles || jsonData.items || jsonData.posts || [];
    
    return itemsArray.map((item: any) => ({
      external_id: item.id || item.guid || item.url,
      external_url: item.url || item.link || targetUrl,
      title: (item.title || item.headline || 'Untitled Article').trim(),
      description: sanitizeArticleHtml(item.description || item.summary || ''),
      content: sanitizeArticleHtml(item.content || item.body || item.description || ''),
      pub_date: item.publishedAt || item.pubDate || new Date().toISOString(),
      author: item.author || item.source?.name || source.name,
      image_url: item.urlToImage || item.image || item.featured_image,
    }));
  } catch (err: any) {
    throw new Error(`Failed to parse JSON API feed: ${err.message}`);
  }
}
