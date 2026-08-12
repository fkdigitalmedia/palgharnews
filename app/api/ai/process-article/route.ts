import { NextResponse } from 'next/server';
import { extractFactsFromArticle } from '@/lib/ai/factExtractor';
import { generateAIDraft } from '@/lib/ai/writingEngine';
import { getArticleById, saveArticle } from '@/lib/db/supabase';

export async function POST(req: Request) {
  try {
    const { article_id, writing_mode = 'STANDARD' } = await req.json();

    if (!article_id) {
      return NextResponse.json({ success: false, error: 'Article ID is required.' }, { status: 400 });
    }

    const article = await getArticleById(article_id);
    if (!article) {
      return NextResponse.json({ success: false, error: 'Article not found.' }, { status: 404 });
    }

    // Step 1: Fact Extraction
    const facts = extractFactsFromArticle(article.title, article.content || article.excerpt);

    // Step 2: AI Editorial Draft & SEO Generation
    const draft = generateAIDraft(article.title, article.content || article.excerpt, facts, writing_mode as any);

    // Step 3: Save results & transition status to PENDING_REVIEW (Section 34 Requirement)
    const updated = await saveArticle({
      ...article,
      title: draft.primaryHeadline,
      excerpt: draft.summary,
      content: draft.bodyHtml,
      seo_title: draft.seoTitle,
      meta_description: draft.metaDescription,
      canonical_url: `https://palgharkhabar.com/news/${draft.suggestedSlug}`,
      status: 'PENDING_REVIEW', // MUST be PENDING_REVIEW! Human review is mandatory!
      writing_mode: writing_mode as any,
      word_count: draft.wordCount,
    });

    return NextResponse.json({
      success: true,
      articleId: updated.id,
      newStatus: 'PENDING_REVIEW',
      headline: draft.primaryHeadline,
      alternativeHeadlines: draft.alternativeHeadlines,
      summary: draft.summary,
      facts,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
