'use client';

import React from 'react';
import { Zap, AlertTriangle, Info } from 'lucide-react';

export default function RealTimeAnalyticsPage() {
  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" />
          <h2 className="text-xl font-serif font-bold text-white">Real-Time Traffic Dashboard</h2>
        </div>
        <p className="text-xs text-slate-400">
          Live stream data provider for active active visitors on Palghar Khabar.
        </p>
      </div>

      {/* Section 22 Requirement: Fallback banner when GA4 Realtime API is not connected */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-950/60 border border-amber-800 text-amber-400 flex items-center justify-center mx-auto">
          <Info className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-serif font-bold text-white">Realtime Data Unavailable</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Google Analytics 4 Realtime Reporting API credentials are not currently connected. First-party aggregated hourly metrics are active under Overview.
          </p>
        </div>
      </div>
    </div>
  );
}
