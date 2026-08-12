import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Palghar Khabar AI CMS',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'production',
  });
}
