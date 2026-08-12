'use client';

import React, { useEffect, useState } from 'react';
import { TrendingUp, Save, CheckCircle2, Sliders, Info } from 'lucide-react';
import { getTrendingSettings, updateTrendingSettings } from '@/lib/db/analyticsStore';
import { TrendingSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function TrendingSettingsPage() {
  const [settings, setSettings] = useState<TrendingSettings | null>(null);
  const [enabled, setEnabled] = useState<boolean>(true);
  const [windowHours, setWindowHours] = useState<number>(48);
  const [recencyWeight, setRecencyWeight] = useState<number>(1.5);
  const [velocityWeight, setVelocityWeight] = useState<number>(2.0);
  const [minimumViews, setMinimumViews] = useState<number>(5);

  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getTrendingSettings();
      setSettings(res);
      setEnabled(res.enabled);
      setWindowHours(res.window_hours);
      setRecencyWeight(res.recency_weight);
      setVelocityWeight(res.velocity_weight);
      setMinimumViews(res.minimum_views);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading trending engine settings...
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      const updated = await updateTrendingSettings({
        enabled,
        window_hours: Number(windowHours),
        recency_weight: Number(recencyWeight),
        velocity_weight: Number(velocityWeight),
        minimum_views: Number(minimumViews),
      });

      setSettings(updated);
      setSuccessMsg('Trending engine algorithm parameters saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to update trending settings:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl font-sans">
      {/* Overview Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-serif font-bold text-white">Trending Score Algorithm Parameters</h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Configure mathematical weights for calculating trending articles.
          Formula: <code className="text-emerald-400 font-mono">Trending Score = (Recent Views) × (Recency Weight) × (Velocity)</code>.
        </p>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
          />
          <div>
            <span className="text-xs text-white font-bold block">Enable Dynamic Trending Engine</span>
            <span className="text-[11px] text-slate-400">Section 7 & 8: Calculate real-time velocity & recency</span>
          </div>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Time Window (Hours)</label>
            <input
              type="number"
              min={1}
              max={168}
              value={windowHours}
              onChange={(e) => setWindowHours(parseInt(e.target.value, 10) || 24)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500">Only views within this window influence velocity calculation.</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Recency Multiplier Weight</label>
            <input
              type="number"
              step="0.1"
              min={0.1}
              max={5.0}
              value={recencyWeight}
              onChange={(e) => setRecencyWeight(parseFloat(e.target.value) || 1.0)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500">Higher values give strong preference to newly published stories.</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Velocity Multiplier Weight</label>
            <input
              type="number"
              step="0.1"
              min={0.1}
              max={5.0}
              value={velocityWeight}
              onChange={(e) => setVelocityWeight(parseFloat(e.target.value) || 1.0)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500">Rewards articles experiencing rapid view spikes per hour.</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Minimum View Threshold</label>
            <input
              type="number"
              min={1}
              max={100}
              value={minimumViews}
              onChange={(e) => setMinimumViews(parseInt(e.target.value, 10) || 1)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500">Minimum baseline views required before entering trending lists.</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          {successMsg ? (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 font-mono">Conservative default weights protect editorial integrity.</span>
          )}

          <Button type="submit" disabled={saving} className="flex items-center gap-2 px-6">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Trending Settings'}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
