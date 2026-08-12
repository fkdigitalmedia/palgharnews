'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Settings,
  ShieldAlert,
  ArrowRight,
  Info,
} from 'lucide-react';
import { getAdSenseSettings, getAdPlacements } from '@/lib/db/adsenseStore';
import { AdSenseSettings, AdPlacement } from '@/lib/types';

export default function MonetizationDashboardPage() {
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);
  const [placements, setPlacements] = useState<AdPlacement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [setts, places] = await Promise.all([
          getAdSenseSettings(),
          getAdPlacements(),
        ]);
        setSettings(setts);
        setPlacements(places);
      } catch (err) {
        console.error('Failed to load monetization data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading monetization dashboard...
      </div>
    );
  }

  const activePlacements = placements.filter((p) => p.is_enabled);
  const warnings: string[] = [];

  if (!settings.publisher_id || settings.publisher_id.trim() === '') {
    warnings.push('AdSense Publisher ID is missing or not configured.');
  }

  if (!settings.global_ads_enabled) {
    warnings.push('Ads are globally disabled via the emergency kill switch.');
  }

  if (settings.adsense_enabled && !settings.global_ads_enabled) {
    warnings.push('AdSense is enabled, but Global Ads Switch is OFF.');
  }

  const enabledMissingSlots = placements.filter((p) => p.is_enabled && (!p.ad_slot_id || p.ad_slot_id.trim() === ''));
  if (enabledMissingSlots.length > 0) {
    warnings.push(`${enabledMissingSlots.length} placement(s) are enabled but missing an Ad Slot ID.`);
  }

  if (settings.auto_ads_enabled) {
    warnings.push('Auto Ads are currently ENABLED across the site.');
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Configuration Status Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Google AdSense Card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Google AdSense</span>
            <Settings className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-serif font-bold text-white font-mono">{settings.status}</p>
          <p className="text-[10px] text-slate-500 font-mono">
            {settings.publisher_id ? settings.publisher_id : 'No Publisher ID'}
          </p>
        </div>

        {/* Global Ads Switch Card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Global Ad Switch</span>
            <ShieldAlert className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-bold border ${
                settings.global_ads_enabled
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-rose-950 text-rose-300 border-rose-800'
              }`}
            >
              {settings.global_ads_enabled ? 'ENABLED (LIVE)' : 'DISABLED (OFF)'}
            </span>
          </div>
          <p className="text-[10px] text-slate-500">Emergency Kill Switch</p>
        </div>

        {/* Active Placements Card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Active Placements</span>
            <Layers className="w-4 h-4 text-brand-400" />
          </div>
          <p className="text-2xl font-serif font-bold text-white">{activePlacements.length}</p>
          <p className="text-[10px] text-slate-500">Out of {placements.length} configured slots</p>
        </div>

        {/* Auto Ads Card */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Auto Ads</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-serif font-bold text-white font-mono">
            {settings.auto_ads_enabled ? 'ENABLED' : 'DISABLED'}
          </p>
          <p className="text-[10px] text-slate-500">Automated page placement</p>
        </div>
      </div>

      {/* Real Monetization System Warnings (Section 28) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>Monetization Configuration Warnings</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">{warnings.length} notice(s)</span>
        </div>

        {warnings.length === 0 ? (
          <div className="py-6 flex items-center gap-3 text-emerald-400 text-xs">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Monetization configuration is healthy with zero warnings.</span>
          </div>
        ) : (
          <div className="space-y-3">
            {warnings.map((warn, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-4 rounded-2xl bg-amber-950/40 border border-amber-800/80 text-xs text-amber-200"
              >
                <Info className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-mono">{warn}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/monetization/adsense"
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <Settings className="w-6 h-6 text-emerald-400" />
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </div>
          <h4 className="text-base font-serif font-bold text-white">AdSense Account & Script</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Configure Publisher ID (<code className="text-emerald-400 font-mono">pub-XXXXXXXXXXXXXXXX</code>), account verification, and script toggles.
          </p>
        </Link>

        <Link
          href="/admin/monetization/placements"
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <Layers className="w-6 h-6 text-emerald-400" />
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </div>
          <h4 className="text-base font-serif font-bold text-white">Ad Placements & Devices</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Manage slot IDs, responsive positioning, and mobile vs. desktop visibility rules.
          </p>
        </Link>

        <Link
          href="/admin/monetization/controls"
          className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <ShieldAlert className="w-6 h-6 text-emerald-400" />
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </div>
          <h4 className="text-base font-serif font-bold text-white">Global Emergency Switch</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Instantly kill all ad slots site-wide or configure ad frequency limits and ad-free pages.
          </p>
        </Link>
      </div>
    </div>
  );
}
