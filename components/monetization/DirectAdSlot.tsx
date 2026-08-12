'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { getActiveCreativeForPlacement, recordAdEvent } from '@/lib/db/monetizationStore';
import { AdCreative, AdCampaign } from '@/lib/types';
import { AdSlot } from '@/components/AdSlot';

interface DirectAdSlotProps {
  placementSlug: string;
  adSlotId?: string;
  adFormat?: 'auto' | 'fluid' | 'rectangle';
  className?: string;
}

export default function DirectAdSlot({
  placementSlug,
  className = '',
}: DirectAdSlotProps) {
  const [creative, setCreative] = useState<AdCreative | null>(null);
  const [campaign, setCampaign] = useState<AdCampaign | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadDirectAd() {
      setLoading(true);
      try {
        const res = await getActiveCreativeForPlacement(placementSlug);
        if (res) {
          setCreative(res.creative);
          setCampaign(res.campaign);
          // Asynchronous non-blocking impression event recording (Section 44)
          recordAdEvent('IMPRESSION', res.creative.id, res.campaign.id);
        }
      } catch (err) {
        console.error('Direct ad lookup failed:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDirectAd();
  }, [placementSlug]);

  const handleCreativeClick = () => {
    if (creative && campaign) {
      recordAdEvent('CLICK', creative.id, campaign.id);
    }
  };

  if (loading) {
    return <div className={`min-h-[90px] bg-slate-900/40 animate-pulse rounded-2xl ${className}`} />;
  }

  // Priority 1: Direct Advertiser Campaign Creative
  if (creative) {
    return (
      <div className={`relative group my-4 overflow-hidden rounded-2xl border border-amber-500/30 bg-slate-900 font-sans ${className}`}>
        {/* Transparent Sponsored Disclosure Badge (Section 17) */}
        <div className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-[9px] font-mono font-bold text-amber-400 uppercase tracking-wider">
          Direct Sponsor Ad
        </div>

        <a
          href={creative.destination_url}
          target="_blank"
          rel="noopener sponsored"
          onClick={handleCreativeClick}
          className="block w-full p-4 flex flex-col items-center justify-center text-center space-y-2 hover:opacity-95 transition-opacity"
        >
          {creative.creative_type === 'IMAGE' && creative.image_url ? (
            <div className="relative w-full max-w-[728px] h-[90px]">
              <Image
                src={creative.image_url}
                alt={creative.alt_text || 'Sponsored Advertisement'}
                fill
                sizes="(max-width: 768px) 100vw, 728px"
                className="object-cover rounded-xl"
              />
            </div>
          ) : creative.creative_type === 'HTML' ? (
            <div
              className="w-full text-slate-200 text-xs"
              dangerouslySetInnerHTML={{ __html: creative.html_content || '' }}
            />
          ) : (
            <div className="space-y-1">
              <span className="text-base font-serif font-bold text-white block">
                {creative.name}
              </span>
              <span className="text-xs text-amber-400 underline font-mono">
                Visit Sponsor →
              </span>
            </div>
          )}
        </a>
      </div>
    );
  }

  // Priority 2: Fallback to Google AdSense (Section 10 & 43)
  return <AdSlot slug={placementSlug} className={className} />;
}
