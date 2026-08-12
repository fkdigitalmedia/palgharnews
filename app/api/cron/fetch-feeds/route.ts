import { NextResponse } from 'next/server';
import { getSources } from '@/lib/db/supabase';

export async function GET(req: Request) {
  try {
    const sources = await getSources();
    const activeSources = sources.filter((s) => s.is_active);

    return NextResponse.json({
      success: true,
      activeSourcesCount: activeSources.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
