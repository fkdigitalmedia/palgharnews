import { NextResponse } from 'next/server';
import { processDueScheduledPosts } from '@/lib/db/supabase';

export async function GET() {
  try {
    const result = await processDueScheduledPosts();
    return NextResponse.json({
      success: true,
      message: `Processed ${result.processedCount} scheduled post(s)`,
      publishedArticleIds: result.publishedIds,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error processing scheduled posts' },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
