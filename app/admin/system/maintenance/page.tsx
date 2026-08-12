'use client';

import React, { useEffect, useState } from 'react';
import { ShieldAlert, Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getMaintenanceSettings, updateMaintenanceSettings } from '@/lib/db/scalingStore';
import { MaintenanceSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function MaintenancePage() {
  const [settings, setSettings] = useState<MaintenanceSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [msg, setMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getMaintenanceSettings();
        setSettings(data);
      } catch (err) {
        console.error('Failed to load maintenance settings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    const updated = await updateMaintenanceSettings(settings);
    setSettings(updated);
    setMsg('Maintenance mode settings updated successfully.');
    setTimeout(() => setMsg(''), 4000);
  };

  if (loading || !settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading Maintenance Mode settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">System Maintenance Mode</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 55: Enable global maintenance mode with HTTP 503 retry headers for search engines.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 font-mono text-xs">
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
          <div className="space-y-1">
            <span className="font-bold text-white text-sm font-sans">Enable Maintenance Mode</span>
            <p className="text-[11px] text-slate-400">
              When enabled, public visitors see the custom maintenance screen.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.is_enabled}
            onChange={(e) => setSettings({ ...settings, is_enabled: e.target.checked })}
            className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <label className="font-bold text-slate-300">Public Maintenance Notice Message</label>
          <textarea
            rows={4}
            value={settings.message}
            onChange={(e) => setSettings({ ...settings, message: e.target.value })}
            className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 focus:outline-none"
            required
          />
        </div>

        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
          <div className="space-y-1">
            <span className="font-bold text-white text-sm font-sans">Allow Admin Access</span>
            <p className="text-[11px] text-slate-400">
              Permit authenticated staff to bypass maintenance screen.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.allow_admin_access}
            onChange={(e) => setSettings({ ...settings, allow_admin_access: e.target.checked })}
            className="w-5 h-5 accent-brand-500 rounded cursor-pointer"
          />
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <Button type="submit" className="px-6 py-3 font-bold flex items-center gap-2">
            <Save className="w-4 h-4" />
            <span>Save Maintenance Configuration</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
