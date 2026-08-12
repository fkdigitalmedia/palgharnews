'use client';

import React, { useEffect, useState } from 'react';
import { Trash2, Save, CheckCircle2, Info } from 'lucide-react';
import { getAnalyticsSettings, updateAnalyticsSettings } from '@/lib/db/analyticsStore';
import { AnalyticsSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function DataRetentionPage() {
  const [settings, setSettings] = useState<AnalyticsSettings | null>(null);
  const [retentionDays, setRetentionDays] = useState<number>(90);
  const [errorRetention, setErrorRetention] = useState<number>(30);
  const [jobRetention, setJobRetention] = useState<number>(30);

  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getAnalyticsSettings();
      setSettings(res);
      setRetentionDays(res.data_retention_days || 90);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading retention parameters...
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      const updated = await updateAnalyticsSettings({
        data_retention_days: Number(retentionDays),
      });

      setSettings(updated);
      setSuccessMsg('Data retention parameters saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to save retention settings:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-rose-400" />
          <h2 className="text-xl font-serif font-bold text-white">Telemetry & Log Data Retention Policy</h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Configure automated purge intervals for high-volume logs.
          <span className="text-emerald-400 font-bold block mt-1 font-mono">
            Note: Article news content, editorial revisions, and media are NEVER purged during log cleanups.
          </span>
        </p>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              Analytics Event Log Retention (Days)
            </label>
            <input
              type="number"
              min={7}
              max={365}
              value={retentionDays}
              onChange={(e) => setRetentionDays(parseInt(e.target.value, 10) || 30)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500">Purge page view and click events older than this threshold.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">
                Application Error Log Retention (Days)
              </label>
              <input
                type="number"
                min={7}
                max={180}
                value={errorRetention}
                onChange={(e) => setErrorRetention(parseInt(e.target.value, 10) || 14)}
                className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">
                Background Job Log Retention (Days)
              </label>
              <input
                type="number"
                min={7}
                max={180}
                value={jobRetention}
                onChange={(e) => setJobRetention(parseInt(e.target.value, 10) || 14)}
                className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          {successMsg ? (
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 font-mono">Sensible defaults keep database size lean.</span>
          )}

          <Button type="submit" disabled={saving} className="flex items-center gap-2 px-6">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Retention Rules'}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
