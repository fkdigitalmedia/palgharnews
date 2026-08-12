'use client';

import React, { useEffect, useState } from 'react';
import { Globe, CheckCircle2, AlertTriangle, ExternalLink, Save, FileCode } from 'lucide-react';
import { getSEOSettings, updateSEOSettings } from '@/lib/db/seoSettings';
import { SEOSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function SearchConsolePage() {
  const [settings, setSettings] = useState<SEOSettings | null>(null);
  const [gscCode, setGscCode] = useState<string>('');
  const [bingCode, setBingCode] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getSEOSettings();
      setSettings(res);
      setGscCode(res.google_search_console_verification || '');
      setBingCode(res.bing_verification || '');
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading Search Console settings...
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    setSuccessMsg('');
    try {
      await updateSEOSettings({
        google_search_console_verification: gscCode.trim(),
        bing_verification: bingCode.trim(),
      });
      setSuccessMsg('Search Console verification parameters saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to save Search Console verification:', err);
    } finally {
      setSaving(false);
    }
  };

  const isConfigured = !!gscCode.trim();
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      {/* Verification Status Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-brand-400" />
            <h2 className="text-xl font-serif font-bold text-white">Google Search Console Readiness</h2>
          </div>
          <p className="text-xs text-slate-400">
            Configure site ownership verification metadata to register your domain with Google Search Console and Bing Webmaster Tools.
          </p>
        </div>

        <div>
          {isConfigured ? (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-mono font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Verification Configured</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-xs font-mono font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Verification Not Configured</span>
            </span>
          )}
        </div>
      </div>

      {/* Verification Code Form */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              Google Site Verification Code / Meta Token
            </label>
            <p className="text-[11px] text-slate-400">
              Enter the string provided by Google Search Console (e.g., <code className="bg-slate-950 px-1 py-0.5 rounded text-emerald-400 font-mono">abc123xyz...</code> or complete meta tag).
            </p>
            <input
              type="text"
              placeholder="e.g. google-site-verification=abc123xyz"
              value={gscCode}
              onChange={(e) => setGscCode(e.target.value)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500 font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              Bing Webmaster Verification Code (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. msvalidate.01=xyz789"
              value={bingCode}
              onChange={(e) => setBingCode(e.target.value)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500 font-mono"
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
            <span className="text-xs text-slate-500">HTML meta tag rendered in public head when saved.</span>
          )}

          <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Verification Settings'}</span>
          </Button>
        </div>
      </div>

      {/* Resource Quick Links Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-sm font-mono font-bold text-slate-300">Discovery Resources for Google Search Console</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <a
            href={`${baseUrl}/sitemap.xml`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-brand-500 text-slate-200 transition-colors"
          >
            <div className="space-y-0.5">
              <span className="font-bold block text-white">XML Sitemap URL</span>
              <span className="text-[11px] text-slate-500 font-mono">{baseUrl}/sitemap.xml</span>
            </div>
            <ExternalLink className="w-4 h-4 text-brand-400" />
          </a>

          <a
            href={`${baseUrl}/rss.xml`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-brand-500 text-slate-200 transition-colors"
          >
            <div className="space-y-0.5">
              <span className="font-bold block text-white">RSS Feed URL</span>
              <span className="text-[11px] text-slate-500 font-mono">{baseUrl}/rss.xml</span>
            </div>
            <ExternalLink className="w-4 h-4 text-brand-400" />
          </a>
        </div>
      </div>
    </div>
  );
}
