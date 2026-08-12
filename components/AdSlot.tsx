'use client';

import React, { useEffect, useState } from 'react';
import { getAdSenseSettings, getAdPlacements, validatePublisherId } from '@/lib/db/adsenseStore';
import { AdSenseSettings, AdPlacement } from '@/lib/types';

interface AdSlotProps {
  slug: string;
  className?: string;
  isPreview?: boolean;
  articleAdsEnabled?: boolean | null; // NULL = global, TRUE = force on, FALSE = force off (Section 23)
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export function AdSlot({ slug, className = '', isPreview = false, articleAdsEnabled }: AdSlotProps) {
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);
  const [placement, setPlacement] = useState<AdPlacement | null>(null);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      const [setts, places] = await Promise.all([
        getAdSenseSettings(),
        getAdPlacements(),
      ]);
      setSettings(setts);
      const match = places.find((p) => p.slug.toUpperCase() === slug.toUpperCase());
      setPlacement(match || null);
      setLoaded(true);
    }
    loadData();
  }, [slug]);

  if (!loaded || !settings || !placement) {
    return null;
  }

  // Section 23: Article-level override check
  if (articleAdsEnabled === false) {
    return null;
  }

  const isDev = process.env.NODE_ENV === 'development';
  const pubId = settings.publisher_id ? settings.publisher_id.trim() : '';

  // Section 25: Admin Article Preview Mode
  if (isPreview) {
    return (
      <div className={`p-4 rounded-2xl bg-slate-900/60 border border-dashed border-slate-700 text-center space-y-1 ${className}`}>
        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
          Advertisement Preview ({placement.name})
        </span>
        <div className="py-6 px-4 bg-slate-950/80 rounded-xl text-xs font-mono text-slate-400">
          Ad Slot ID: {placement.ad_slot_id || 'Not Configured'} • Type: {placement.placement_type}
        </div>
      </div>
    );
  }

  // Section 26: Local Development Mode Placeholder
  if (isDev) {
    if (!settings.global_ads_enabled || !settings.adsense_enabled || !placement.is_enabled) {
      return null;
    }
    return (
      <div className={`p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-1 my-4 ${className}`}>
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
          Advertisement (Dev Mode Placeholder)
        </span>
        <div className="py-8 bg-slate-950 rounded-xl text-xs font-mono text-emerald-400 border border-slate-800/80">
          Slot: {placement.slug} ({placement.ad_slot_id || 'pub-dev-slot'})
        </div>
      </div>
    );
  }

  // Section 7 & 11: Production Enablement Validation
  if (!settings.global_ads_enabled || !settings.adsense_enabled || !placement.is_enabled) {
    return null;
  }

  if (!pubId || !validatePublisherId(pubId) || !placement.ad_slot_id) {
    return null;
  }

  // Section 12: Device controls responsive wrapper classes
  let deviceClasses = '';
  if (!placement.show_on_mobile && placement.show_on_desktop) {
    deviceClasses = 'hidden md:block';
  } else if (placement.show_on_mobile && !placement.show_on_desktop) {
    deviceClasses = 'block md:hidden';
  } else if (!placement.show_on_mobile && !placement.show_on_desktop) {
    return null;
  }

  // Trigger AdSense script push
  try {
    if (typeof window !== 'undefined') {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  } catch (e) {
    console.error('AdSense push error:', e);
  }

  return (
    <div className={`my-6 space-y-1 text-center ${deviceClasses} ${className}`}>
      {/* Section 20: Subtle Advertisement Label */}
      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">
        Advertisement
      </span>

      {/* Production Responsive Ad Unit Container */}
      <div className="overflow-hidden rounded-2xl bg-slate-900/40 border border-slate-800/60 p-2 min-h-[90px] flex items-center justify-center">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={pubId}
          data-ad-slot={placement.ad_slot_id}
          data-ad-format={placement.placement_type === 'RESPONSIVE' ? 'auto' : 'fluid'}
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
