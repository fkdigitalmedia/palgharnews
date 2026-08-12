import { NextRequest, NextResponse } from 'next/server';
import { bulkArticleAction } from '@/lib/db/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, articleIds, payload } = body;

    if (!action || !Array.isArray(articleIds) || articleIds.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid parameters' }, { status: 400 });
    }

    // Safety: Bulk Publish is strictly NOT permitted by default
    if (action === 'PUBLISH') {
      return NextResponse.json(
        { success: false, error: 'Bulk publishing is prohibited by newsroom security policy.' },
        { status: 403 }
      );
    }

    const result = await bulkArticleAction(action, articleIds, payload);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
