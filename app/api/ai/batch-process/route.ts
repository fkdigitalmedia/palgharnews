import { NextResponse } from 'next/server';
import { extractFactsFromArticle } from '@/lib/ai/factExtractor';
import { generateAIDraft } from '@/lib/ai/writingEngine';
import { getArticleById, saveArticle } from '@/lib/db/supabase';

export async function POST(req: Request) {
  try {
    const { article_ids = [], writing_mode = 'STANDARD' } = await req.json();

    if (!Array.isArray(article_ids) || article_ids.length === 0) {
      return NextResponse.json({ success: false, error: 'No article IDs provided for batch processing.' }, { status: 400 });
    }

    let processedCount = 0;
    let failedCount = 0;

    for (const id of article_ids) {
      try {
        const article = await getArticleById(id);
        if (article) {
          const facts = extractFactsFromArticle(article.title, article.content || article.excerpt);
          const draft = generateAIDraft(article.title, article.content || article.excerpt, facts, writing_mode as any);

          await saveArticle({
            ...article,
            title: draft.primaryHeadline,
            excerpt: draft.summary,
            content: draft.bodyHtml,
            seo_title: draft.seoTitle,
            meta_description: draft.metaDescription,
            status: 'PENDING_REVIEW',
            writing_mode: writing_mode as any,
            word_count: draft.wordCount,
          });

          processedCount++;
        }
      } catch {
        failedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        total: article_ids.length,
        processed: processedCount,
        failed: failedCount,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
