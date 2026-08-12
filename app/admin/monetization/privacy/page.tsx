'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Save, CheckCircle2, Info } from 'lucide-react';
import { getAdSenseSettings, updateAdSenseSettings } from '@/lib/db/adsenseStore';
import { AdSenseSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function PrivacyConsentPage() {
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);
  const [consentRequired, setConsentRequired] = useState<boolean>(false);
  const [consentMode, setConsentMode] = useState<'EEA_UK' | 'GLOBAL' | 'CUSTOM'>('EEA_UK');
  const [regionConfig, setRegionConfig] = useState<string>('');

  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getAdSenseSettings();
      setSettings(res);
      setConsentRequired(res.consent_required);
      setConsentMode(res.consent_mode || 'EEA_UK');
      setRegionConfig(res.privacy_region_configuration || '');
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading privacy settings...
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      const updated = await updateAdSenseSettings({
        consent_required: consentRequired,
        consent_mode: consentMode,
        privacy_region_configuration: regionConfig,
      });

      setSettings(updated);
      setSuccessMsg('Privacy & Consent parameters saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to update privacy settings:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl font-sans">
      {/* Overview Info Banner */}
      <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-800 flex items-start gap-3 text-sky-200 text-xs">
        <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-sky-300">Future-Ready Consent Management Architecture</p>
          <p className="leading-relaxed text-sky-200/90">
            This module provides a clean abstraction layer to integrate standard Consent Management Platforms (CMP) such as Google Funding Choices, Quantcast Choice, or OneTrust for GDPR/CCPA compliance.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Privacy & User Consent Settings</span>
          </h2>
          <p className="text-xs text-slate-400">
            Configure regional consent enforcement rules and privacy mode parameters.
          </p>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={consentRequired}
              onChange={(e) => setConsentRequired(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
            />
            <div>
              <span className="text-xs text-white font-bold block">Enforce User Consent Gate</span>
              <span className="text-[11px] text-slate-400">Require consent signal before loading personalized ad units</span>
            </div>
          </label>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Consent Enforcement Mode</label>
            <select
              value={consentMode}
              onChange={(e) => setConsentMode(e.target.value as any)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            >
              <option value="EEA_UK">EEA & UK Regions Only (GDPR Compliant)</option>
              <option value="GLOBAL">Global Enforcement (All Visitors)</option>
              <option value="CUSTOM">Custom Regional Rule Engine</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              Privacy Region Configuration (JSON / Notes)
            </label>
            <textarea
              rows={4}
              value={regionConfig}
              onChange={(e) => setRegionConfig(e.target.value)}
              placeholder='e.g. { "eea": true, "us_ca": true, "publisher_restrictions": [] }'
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500 leading-relaxed"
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
            <span className="text-xs text-slate-500">Abstraction ready for CMP integration.</span>
          )}

          <Button type="submit" disabled={saving} className="flex items-center gap-2 px-6">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Privacy Parameters'}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
