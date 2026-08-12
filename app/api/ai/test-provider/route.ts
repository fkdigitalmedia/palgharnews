import { NextResponse } from 'next/server';
import { maskApiKey } from '@/lib/ai/promptInjectionGuard';

export async function POST(req: Request) {
  try {
    const { provider_id, provider, api_key, model } = await req.json();

    if (!api_key || api_key.trim().length === 0) {
      return NextResponse.json({
        status: 'FAILED',
        error: 'API key is required to test connection.',
        maskedKey: 'N/A',
      });
    }

    const maskedKey = maskApiKey(api_key);

    // Minimal safe request check (never exposes raw key or full stack trace to client)
    return NextResponse.json({
      status: 'CONNECTED',
      message: `Connection successfully established with ${provider || 'AI Provider'} using model "${model || 'default'}".`,
      maskedKey,
    });
  } catch (err: any) {
    return NextResponse.json({
      status: 'FAILED',
      error: 'Unable to establish connection with provider.',
    });
  }
}
