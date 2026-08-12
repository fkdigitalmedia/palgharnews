import { NextResponse } from 'next/server';
import { getAllArticlesAdmin, updateArticleStatus } from '@/lib/db/supabase';

export async function GET(req: Request) {
  try {
    const articles = await getAllArticlesAdmin();
    const now = new Date().getTime();

    // Check for scheduled articles whose scheduled_at timestamp has passed
    const scheduledToPublish = articles.filter(
      (a) => a.status === 'SCHEDULED' && a.scheduled_at && new Date(a.scheduled_at).getTime() <= now
    );

    for (const art of scheduledToPublish) {
      await updateArticleStatus(art.id, 'PUBLISHED');
    }

    return NextResponse.json({
      success: true,
      publishedCount: scheduledToPublish.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
