import { NextResponse } from 'next/server';
import { fetchFeed } from '@/lib/fetcher/feedService';
import { detectDuplicateArticle } from '@/lib/duplicates/detector';
import { getSources, getAllArticlesAdmin, saveArticle, saveSource } from '@/lib/db/supabase';

export async function POST(req: Request) {
  const startedAt = new Date().toISOString();
  try {
    const { source_id } = await req.json();
    const sources = await getSources();
    const targetSource = sources.find((s) => s.id === source_id) || sources[0];

    if (!targetSource) {
      return NextResponse.json({ success: false, error: 'Source not found.' }, { status: 404 });
    }

    const existingArticles = await getAllArticlesAdmin();

    let itemsFound = 0;
    let itemsImported = 0;
    let duplicatesFound = 0;
    let itemsSkipped = 0;

    try {
      const items = await fetchFeed(targetSource);
      itemsFound = items.length;

      for (const item of items) {
        // Run 4-level Duplicate Detection
        const dupResult = detectDuplicateArticle(
          {
            external_url: item.url,
            external_id: item.externalId,
            title: item.title,
            source_id: targetSource.id,
          },
          existingArticles.map((a) => ({
            id: a.id,
            external_url: a.source_url || a.canonical_url || '',
            external_id: undefined,
            title: a.title,
            source_id: a.source_id,
          }))
        );

        if (dupResult.status === 'DUPLICATE') {
          duplicatesFound++;
          continue;
        }

        // Generate URL slug
        const slug = `${item.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-')}-${Date.now().toString().slice(-4)}`;

        // Save imported article with status = IMPORTED
        await saveArticle({
          title: item.title,
          original_title: item.title,
          slug,
          excerpt: item.description,
          content: item.content || item.description,
          original_description: item.description,
          original_content: item.content,
          featured_image: item.imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
          author_name: item.author || targetSource.name,
          category_id: targetSource.default_category_id,
          source_id: targetSource.id,
          source_attribution: targetSource.attribution_text || `Source: ${targetSource.name}`,
          source_url: item.url,
          status: 'IMPORTED', // Phase 2 requirement: MUST be IMPORTED
          duplicate_status: dupResult.status,
          published_at: item.publishedAt,
        });

        itemsImported++;
      }

      // Update Source Health & Timestamps: Preserve last_success_at
      const now = new Date().toISOString();
      await saveSource({
        ...targetSource,
        last_fetched_at: now,
        last_success_at: now,
        health_status: 'HEALTHY',
      });

      return NextResponse.json({
        success: true,
        summary: {
          imported: itemsImported,
          duplicates: duplicatesFound,
          skipped: itemsSkipped,
          failed: 0,
        },
      });
    } catch (fetchErr: any) {
      // On failure: update health status to WARNING/FAILED but PRESERVE last_success_at!
      const now = new Date().toISOString();
      await saveSource({
        ...targetSource,
        last_fetched_at: now,
        last_error_at: now,
        health_status: 'FAILED',
      });

      return NextResponse.json({
        success: false,
        error: fetchErr.message,
        summary: {
          imported: 0,
          duplicates: 0,
          skipped: 0,
          failed: 1,
        },
      }, { status: 500 });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
