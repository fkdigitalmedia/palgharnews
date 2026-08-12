'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getAdSenseSettings, validatePublisherId } from '@/lib/db/adsenseStore';
import { AdSenseSettings } from '@/lib/types';

export function AdSenseScriptProvider() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);

  useEffect(() => {
    async function loadSettings() {
      const res = await getAdSenseSettings();
      setSettings(res);
    }
    loadSettings();
  }, []);

  if (!settings) return null;

  // 1. Check Path Exclusions (Section 5 & 32 requirement)
  // Never load on admin, login, preview, or error pages
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.includes('/preview')
  ) {
    return null;
  }

  // 2. Check Emergency Kill Switch & Enablement (Section 5 & 7 requirement)
  if (!settings.global_ads_enabled || !settings.adsense_enabled) {
    return null;
  }

  // 3. Check Publisher ID validity (Section 3 requirement)
  const pubId = settings.publisher_id ? settings.publisher_id.trim() : '';
  if (!pubId || !validatePublisherId(pubId)) {
    return null;
  }

  const scriptSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`;

  return (
    <>
      {/* Verification meta tag (Section 4 requirement) */}
      {settings.verification_code && (
        <meta name="google-adsense-account" content={settings.verification_code} />
      )}

      {/* Single AdSense Script Tag (Section 6 & 8 requirement) */}
      <script
        async
        src={scriptSrc}
        crossOrigin="anonymous"
        {...(settings.auto_ads_enabled ? { 'data-ad-client': pubId } : {})}
      />
    </>
  );
}
