'use client';

import React, { useEffect, useState } from 'react';
import { LineChart, Search, Globe, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getSEOSettings } from '@/lib/db/seoSettings';
import { SEOSettings } from '@/lib/types';

export default function SEOAnalyticsPage() {
  const [seo, setSeo] = useState<SEOSettings | null>(null);

  useEffect(() => {
    async function loadData() {
      const res = await getSEOSettings();
      setSeo(res);
    }
    loadData();
  }, []);

  if (!seo) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading SEO performance data...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <LineChart className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-serif font-bold text-white">SEO Organic Performance</h2>
        </div>
        <p className="text-xs text-slate-400">
          Organic search discovery metrics across search engines.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">Robots.txt Status</span>
          <p className="text-base font-serif font-bold text-emerald-400">
            {seo.robots_enabled ? 'ALLOW ALL (HEALTHY)' : 'BLOCK ALL'}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">XML Sitemap Status</span>
          <p className="text-base font-serif font-bold text-emerald-400">
            {seo.sitemap_enabled ? 'ENABLED & GENERATED' : 'DISABLED'}
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-2">
        <p className="text-xs text-slate-400">
          Search clicks, impressions, CTR, and average keyword position require Google Search Console API authorization.
        </p>
      </div>
    </div>
  );
}
