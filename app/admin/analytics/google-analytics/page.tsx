'use client';

import React, { useEffect, useState } from 'react';
import { Globe, Save, CheckCircle2, AlertTriangle, Power, Trash2, ShieldCheck } from 'lucide-react';
import { getAnalyticsSettings, updateAnalyticsSettings, validateGAMeasurementId } from '@/lib/db/analyticsStore';
import { AnalyticsSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function GoogleAnalyticsPage() {
  const [settings, setSettings] = useState<AnalyticsSettings | null>(null);
  const [gaId, setGaId] = useState<string>('');
  const [enabled, setEnabled] = useState<boolean>(false);
  const [consentAware, setConsentAware] = useState<boolean>(true);

  const [gaIdError, setGaIdError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getAnalyticsSettings();
      setSettings(res);
      setGaId(res.ga_measurement_id || '');
      setEnabled(res.analytics_enabled);
      setConsentAware(res.consent_aware);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading Google Analytics settings...
      </div>
    );
  }

  const handleGaIdChange = (val: string) => {
    setGaId(val);
    if (val.trim() && !validateGAMeasurementId(val)) {
      setGaIdError('Invalid format. Measurement ID must follow format: G-XXXXXXXXXX');
    } else {
      setGaIdError('');
    }
  };

  const handleSave = async (toggleEnable?: boolean) => {
    if (gaId.trim() && !validateGAMeasurementId(gaId)) {
      setGaIdError('Invalid format. Measurement ID must follow format: G-XXXXXXXXXX');
      return;
    }

    setSaving(true);
    setSuccessMsg('');
    const shouldEnable = toggleEnable !== undefined ? toggleEnable : enabled;

    try {
      const updated = await updateAnalyticsSettings({
        ga_measurement_id: gaId.trim(),
        analytics_enabled: shouldEnable,
        consent_aware: consentAware,
      });

      setSettings(updated);
      setEnabled(updated.analytics_enabled);
      setSuccessMsg('Google Analytics 4 settings updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to update GA4 settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm('Are you sure you want to remove the GA4 Measurement ID and disable analytics?')) return;
    setGaId('');
    setEnabled(false);
    await updateAnalyticsSettings({
      ga_measurement_id: '',
      analytics_enabled: false,
    });
    setSuccessMsg('Google Analytics configuration removed.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      {/* Overview Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Google Analytics 4 (GA4) Integration</h2>
          </div>
          <p className="text-xs text-slate-400">
            Configure your official GA4 Measurement ID for external site traffic intelligence.
          </p>
        </div>

        <span
          className={`px-3 py-1.5 rounded-full font-mono text-xs font-bold border ${
            settings.analytics_enabled && settings.ga_measurement_id
              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
        >
          {settings.analytics_enabled ? 'GA4 ENABLED' : 'GA4 DISABLED'}
        </span>
      </div>

      {/* Form Fields Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              GA4 Measurement ID <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={gaId}
              onChange={(e) => handleGaIdChange(e.target.value)}
              className={`w-full p-3.5 bg-slate-950 border rounded-xl text-xs font-mono text-emerald-400 placeholder-slate-600 focus:outline-none ${
                gaIdError ? 'border-rose-600' : 'border-slate-800 focus:border-emerald-500'
              }`}
            />
            {gaIdError ? (
              <p className="text-[11px] text-rose-400 font-mono flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{gaIdError}</span>
              </p>
            ) : (
              <p className="text-[11px] text-slate-500 font-mono">
                Format: <code className="text-slate-400">G-XXXXXXXXXX</code>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <div>
                <span className="text-xs text-white font-bold block">Enable GA4 Script Loading</span>
                <span className="text-[11px] text-slate-400">Section 3: Only loads on public pages</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAware}
                onChange={(e) => setConsentAware(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <div>
                <span className="text-xs text-white font-bold block">Consent-Aware Analytics (Section 4)</span>
                <span className="text-[11px] text-slate-400">Respect user consent signal before initialization</span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleRemove}
            className="px-4 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-mono font-semibold transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove Config</span>
          </button>

          <div className="flex items-center gap-3">
            {enabled ? (
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="px-4 py-2 rounded-xl bg-amber-950 border border-amber-800 text-amber-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" />
                <span>Disable GA4</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="px-4 py-2 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" />
                <span>Enable GA4</span>
              </button>
            )}

            <Button onClick={() => handleSave()} disabled={saving || !!gaIdError} className="flex items-center gap-2 px-6">
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </Button>
          </div>
        </div>

        {successMsg && (
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold pt-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}
