'use client';

import React from 'react';
import { SearchCheck, Key, ShieldCheck } from 'lucide-react';

export default function SearchConsoleAnalyticsPage() {
  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <SearchCheck className="w-5 h-5 text-sky-400" />
          <h2 className="text-xl font-serif font-bold text-white">Google Search Console Integration</h2>
        </div>
        <p className="text-xs text-slate-400">
          Server-side OAuth credentials layer for organic impressions, CTR, and search keyword positioning.
        </p>
      </div>

      {/* Section 23 & 24 Requirement: Configuration State Display */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
          <Key className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="font-bold text-white block">OAuth Server Abstraction Active</span>
            <span className="text-slate-400">OAuth refresh tokens and client secrets are safely stored server-side.</span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-800/80 text-center space-y-2">
          <h3 className="text-base font-serif font-bold text-amber-300">Search Console API Not Connected</h3>
          <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
            Google Search Console API service account credentials have not been configured for live telemetry sync.
          </p>
        </div>
      </div>
    </div>
  );
}
