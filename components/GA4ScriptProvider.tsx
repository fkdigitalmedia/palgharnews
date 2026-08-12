'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getAnalyticsSettings, validateGAMeasurementId } from '@/lib/db/analyticsStore';
import { AnalyticsSettings } from '@/lib/types';

/**
 * Section 4: Privacy & Consent Abstraction Layer
 * Allows external CMP (e.g. Google Funding Choices, OneTrust) to toggle analytics consent.
 */
export const analyticsConsent = {
  hasConsent: (): boolean => {
    if (typeof window === 'undefined') return true;
    const consent = localStorage.getItem('pk_analytics_consent');
    return consent !== 'denied';
  },
  setConsent: (granted: boolean) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pk_analytics_consent', granted ? 'granted' : 'denied');
    }
  },
};

export function GA4ScriptProvider() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<AnalyticsSettings | null>(null);

  useEffect(() => {
    async function loadData() {
      const res = await getAnalyticsSettings();
      setSettings(res);
    }
    loadData();
  }, []);

  if (!settings) return null;

  // 1. Path Safety Exclusions (Section 3)
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.includes('/preview')
  ) {
    return null;
  }

  // 2. Development Mode Excluded by Default
  if (process.env.NODE_ENV === 'development') {
    return null;
  }

  // 3. Analytics Switch & Measurement ID Validation (Section 2 & 3)
  if (!settings.analytics_enabled) return null;

  const gaId = settings.ga_measurement_id ? settings.ga_measurement_id.trim() : '';
  if (!gaId || !validateGAMeasurementId(gaId)) return null;

  // 4. Privacy Consent Gate (Section 4)
  if (settings.consent_aware && !analyticsConsent.hasConsent()) {
    return null;
  }

  return (
    <>
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_path: window.location.pathname,
              anonymize_ip: true
            });
          `,
        }}
      />
    </>
  );
}
