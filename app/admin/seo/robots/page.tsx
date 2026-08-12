'use client';

import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Save, RefreshCw } from 'lucide-react';
import { getSEOSettings, updateSEOSettings } from '@/lib/db/seoSettings';
import { SEOSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function RobotsManagementPage() {
  const [settings, setSettings] = useState<SEOSettings | null>(null);
  const [robotsTxt, setRobotsTxt] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Robots Safety Confirmation state (Section 9)
  const [isBlockingAllDetected, setIsBlockingAllDetected] = useState<boolean>(false);
  const [userConfirmedBlocking, setUserConfirmedBlocking] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      const res = await getSEOSettings();
      setSettings(res);
      setRobotsTxt(res.robots_txt_content || '');
    }
    loadData();
  }, []);

  // Monitor robots.txt for dangerous Disallow: / directive
  useEffect(() => {
    const lines = robotsTxt.split('\n');
    const isDangerous = lines.some((line) => {
      const trimmed = line.trim().toLowerCase();
      return trimmed === 'disallow: /' || trimmed === 'disallow:/';
    });

    setIsBlockingAllDetected(isDangerous);
    if (!isDangerous) {
      setUserConfirmedBlocking(false);
    }
  }, [robotsTxt]);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading robots configuration...
      </div>
    );
  }

  const handleSave = async () => {
    if (isBlockingAllDetected && !userConfirmedBlocking) {
      alert('Safety Warning: You must explicitly confirm that you intend to block the entire website before saving.');
      return;
    }

    setSaving(true);
    setSuccessMsg('');
    try {
      await updateSEOSettings({
        robots_txt_content: robotsTxt,
      });
      setSuccessMsg('robots.txt configuration saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to save robots.txt:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = () => {
    const defaultRobots = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /internal/
Disallow: /private/

Sitemap: ${settings.canonical_base_url || 'https://palgharkhabar.com'}/sitemap.xml`;
    setRobotsTxt(defaultRobots);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white">robots.txt Configuration</h2>
          <p className="text-xs text-slate-400">
            Define crawling rules for web search engines. Disallow private admin and API paths while keeping public news content discoverable.
          </p>
        </div>

        {/* Prominent Danger Warning Alert if Disallow: / detected (Section 9) */}
        {isBlockingAllDetected && (
          <div className="p-5 rounded-2xl bg-rose-950/80 border-2 border-rose-600 space-y-3 animate-pulse">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <span>CRITICAL SAFETY WARNING: Entire Site Crawling Block Detected!</span>
            </div>
            <p className="text-xs text-rose-200 leading-relaxed">
              Your robots.txt includes <code className="bg-rose-900 px-1 py-0.5 rounded text-white font-mono">Disallow: /</code>.
              This directive prohibits Google, Bing, and all search engines from crawling and indexing your entire news website!
            </p>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-rose-900/40 border border-rose-700 cursor-pointer">
              <input
                type="checkbox"
                checked={userConfirmedBlocking}
                onChange={(e) => setUserConfirmedBlocking(e.target.checked)}
                className="mt-0.5 rounded text-rose-600 focus:ring-rose-500"
              />
              <span className="text-xs text-white font-semibold">
                I explicitly confirm that I intend to block all search engine crawlers from the entire website.
              </span>
            </label>
          </div>
        )}

        {/* Editor Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <label className="font-mono font-bold text-slate-300">robots.txt Content</label>
            <button
              onClick={handleResetDefault}
              className="text-brand-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset to Safe Defaults</span>
            </button>
          </div>

          <textarea
            rows={12}
            value={robotsTxt}
            onChange={(e) => setRobotsTxt(e.target.value)}
            className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-brand-500 leading-relaxed"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          {successMsg ? (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500">Live endpoint: <code className="text-slate-300">/robots.txt</code></span>
          )}

          <Button
            onClick={handleSave}
            disabled={saving || (isBlockingAllDetected && !userConfirmedBlocking)}
            className="flex items-center gap-2 px-6"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Robots Configuration'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
