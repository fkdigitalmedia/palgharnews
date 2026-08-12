'use client';

import React, { useEffect, useState } from 'react';
import { DollarSign, AlertCircle, Settings } from 'lucide-react';
import { getAdSenseSettings } from '@/lib/db/adsenseStore';
import { AdSenseSettings } from '@/lib/types';

export default function AdSenseAnalyticsPage() {
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);

  useEffect(() => {
    async function loadData() {
      const res = await getAdSenseSettings();
      setSettings(res);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading AdSense analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-serif font-bold text-white">Google AdSense Reporting Analytics</h2>
        </div>
        <p className="text-xs text-slate-400">
          AdSense Reporting API abstraction layer for impressions, RPM, and CTR metrics.
        </p>
      </div>

      {/* Configuration Status Card */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
        <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">AdSense Account Status</span>
        <p className="text-lg font-serif font-bold text-emerald-400">
          Publisher ID: {settings.publisher_id ? settings.publisher_id : 'Not Configured'}
        </p>
      </div>

      {/* Section 26 Requirement: Mandatory Fallback Display when API is not connected */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-serif font-bold text-white">AdSense reporting is not connected</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Google AdSense Management API (v2) OAuth authorization is required to retrieve official revenue, impression, and RPM reporting.
          </p>
        </div>
      </div>
    </div>
  );
}
