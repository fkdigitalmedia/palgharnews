'use client';

import React, { useEffect, useState } from 'react';
import { Sliders, ShieldAlert, Save, CheckCircle2, Power, AlertTriangle, FileText } from 'lucide-react';
import { getAdSenseSettings, updateAdSenseSettings } from '@/lib/db/adsenseStore';
import { AdSenseSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function GlobalControlsPage() {
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);
  const [globalAdsEnabled, setGlobalAdsEnabled] = useState<boolean>(false);
  const [maxArticleAds, setMaxArticleAds] = useState<number>(3);
  const [maxHomepageAds, setMaxHomepageAds] = useState<number>(3);
  const [maxCategoryAds, setMaxCategoryAds] = useState<number>(2);

  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getAdSenseSettings();
      setSettings(res);
      setGlobalAdsEnabled(res.global_ads_enabled);
      setMaxArticleAds(res.max_article_ads || 3);
      setMaxHomepageAds(res.max_homepage_ads || 3);
      setMaxCategoryAds(res.max_category_ads || 2);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading global controls...
      </div>
    );
  }

  const handleSave = async (toggleGlobal?: boolean) => {
    setSaving(true);
    setSuccessMsg('');
    const shouldEnableGlobal = toggleGlobal !== undefined ? toggleGlobal : globalAdsEnabled;

    try {
      const updated = await updateAdSenseSettings({
        global_ads_enabled: shouldEnableGlobal,
        max_article_ads: Number(maxArticleAds),
        max_homepage_ads: Number(maxHomepageAds),
        max_category_ads: Number(maxCategoryAds),
      });

      setSettings(updated);
      setGlobalAdsEnabled(updated.global_ads_enabled);
      setSuccessMsg('Global monetization controls updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to update global controls:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      {/* Emergency Kill Switch Card (Section 7) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <span>Emergency Kill Switch</span>
          </h2>
          <p className="text-xs text-slate-400">
            Instantly enable or disable all ad placements and script tags site-wide across all devices.
          </p>
        </div>

        <div className={`p-6 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
          globalAdsEnabled
            ? 'bg-emerald-950/40 border-emerald-800'
            : 'bg-rose-950/40 border-rose-800'
        }`}>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Site-Wide Ad Status
            </span>
            <div className="flex items-center gap-2">
              <span className={`text-2xl font-serif font-extrabold ${globalAdsEnabled ? 'text-emerald-400' : 'text-rose-400'}`}>
                {globalAdsEnabled ? 'ADS ARE ENABLED (LIVE)' : 'ADS ARE DISABLED (KILL SWITCH ACTIVE)'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {globalAdsEnabled
                ? 'All enabled ad slots and scripts are functioning normally.'
                : 'No ad scripts, tags, or placements will render anywhere on the public website.'}
            </p>
          </div>

          <button
            onClick={() => handleSave(!globalAdsEnabled)}
            disabled={saving}
            className={`px-6 py-3 rounded-2xl text-xs font-mono font-bold flex items-center gap-2 shadow-xl transition-all ${
              globalAdsEnabled
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{globalAdsEnabled ? 'KILL ALL ADS NOW' : 'ENABLE GLOBAL ADS'}</span>
          </button>
        </div>
      </div>

      {/* Ad Frequency Limits Card (Section 21) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <span>Ad Density & Frequency Controls</span>
          </h2>
          <p className="text-xs text-slate-400">
            Set conservative maximum limits on the number of ads rendered per page type to protect reading UX.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Max Article Ads</label>
            <input
              type="number"
              min={1}
              max={5}
              value={maxArticleAds}
              onChange={(e) => setMaxArticleAds(parseInt(e.target.value, 10) || 1)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Max Homepage Ads</label>
            <input
              type="number"
              min={1}
              max={5}
              value={maxHomepageAds}
              onChange={(e) => setMaxHomepageAds(parseInt(e.target.value, 10) || 1)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Max Category Ads</label>
            <input
              type="number"
              min={1}
              max={4}
              value={maxCategoryAds}
              onChange={(e) => setMaxCategoryAds(parseInt(e.target.value, 10) || 1)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {successMsg ? (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500">Conservative limits preserve Core Web Vitals score.</span>
          )}

          <Button onClick={() => handleSave()} disabled={saving} className="flex items-center gap-2 px-6">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Frequency Limits'}</span>
          </Button>
        </div>
      </div>

      {/* Ad-Free Content Pages Card (Section 24) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-sm font-mono font-bold text-slate-300 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" />
          <span>Ad-Free Protected Content Pages</span>
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          The following policy & compliance pages automatically enforce an ad-free environment:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
          {['/about', '/contact', '/privacy-policy', '/terms', '/editorial-policy', '/corrections-policy'].map((path) => (
            <div key={path} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 flex items-center justify-between">
              <span>{path}</span>
              <span className="text-[10px] text-emerald-400 font-bold">AD FREE</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
