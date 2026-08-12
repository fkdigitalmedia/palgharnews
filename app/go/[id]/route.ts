import { NextRequest, NextResponse } from 'next/server';
import { getAffiliateLinkById } from '@/lib/db/monetizationStore';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const affiliate = await getAffiliateLinkById(id);

    if (!affiliate || !affiliate.affiliate_url) {
      return NextResponse.redirect(new URL('/', request.url), 302);
    }

    const targetUrl = affiliate.affiliate_url.trim();

    // Prevent open redirect vulnerability (Section 24 requirement)
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      return NextResponse.redirect(new URL('/', request.url), 302);
    }

    return NextResponse.redirect(targetUrl, 302);
  } catch (err) {
    console.error('Affiliate redirect error:', err);
    return NextResponse.redirect(new URL('/', request.url), 302);
  }
}
