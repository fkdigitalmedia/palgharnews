'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle2, AlertTriangle, ShieldCheck, Trash2, Power } from 'lucide-react';
import { getAdSenseSettings, updateAdSenseSettings, validatePublisherId } from '@/lib/db/adsenseStore';
import { AdSenseSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AdSenseSettingsPage() {
  const [settings, setSettings] = useState<AdSenseSettings | null>(null);
  const [publisherId, setPublisherId] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [adsenseEnabled, setAdsenseEnabled] = useState<boolean>(false);
  const [autoAdsEnabled, setAutoAdsEnabled] = useState<boolean>(false);

  const [pubIdError, setPubIdError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getAdSenseSettings();
      setSettings(res);
      setPublisherId(res.publisher_id || '');
      setVerificationCode(res.verification_code || '');
      setAdsenseEnabled(res.adsense_enabled);
      setAutoAdsEnabled(res.auto_ads_enabled);
    }
    loadData();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading AdSense settings...
      </div>
    );
  }

  const handlePublisherIdChange = (val: string) => {
    setPublisherId(val);
    if (val.trim() && !validatePublisherId(val)) {
      setPubIdError('Invalid format. Publisher ID must follow format: pub-XXXXXXXXXXXXXXXX (16 digits)');
    } else {
      setPubIdError('');
    }
  };

  const handleSave = async (enableState?: boolean) => {
    if (publisherId.trim() && !validatePublisherId(publisherId)) {
      setPubIdError('Invalid format. Publisher ID must follow format: pub-XXXXXXXXXXXXXXXX');
      return;
    }

    setSaving(true);
    setSuccessMsg('');
    const shouldEnable = enableState !== undefined ? enableState : adsenseEnabled;

    try {
      const updated = await updateAdSenseSettings({
        publisher_id: publisherId.trim(),
        verification_code: verificationCode.trim(),
        adsense_enabled: shouldEnable,
        auto_ads_enabled: autoAdsEnabled,
      });

      setSettings(updated);
      setAdsenseEnabled(updated.adsense_enabled);
      setSuccessMsg('Google AdSense configuration saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to save AdSense settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleTestConfig = () => {
    if (!publisherId.trim()) {
      alert('Test Result: Publisher ID is not configured.');
    } else if (!validatePublisherId(publisherId)) {
      alert(`Test Result: Publisher ID "${publisherId}" fails format validation (pub-XXXXXXXXXXXXXXXX required).`);
    } else {
      alert(`Test Result: Publisher ID "${publisherId}" format is valid! Script URL: https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`);
    }
  };

  const handleRemoveConfig = async () => {
    if (!confirm('Are you sure you want to remove the Publisher ID and disable AdSense?')) return;
    setPublisherId('');
    setVerificationCode('');
    setAdsenseEnabled(false);
    setAutoAdsEnabled(false);
    await updateAdSenseSettings({
      publisher_id: '',
      verification_code: '',
      adsense_enabled: false,
      auto_ads_enabled: false,
    });
    setSuccessMsg('AdSense configuration removed.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      {/* AdSense Status Card (Section 36) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Google AdSense Account Configuration</h2>
          </div>
          <p className="text-xs text-slate-400">
            Configure your official Google AdSense Publisher ID and site verification details.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-full font-mono text-xs font-bold border ${
              settings.status === 'ENABLED'
                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                : settings.status === 'DISABLED'
                ? 'bg-amber-950 text-amber-300 border-amber-800'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            STATUS: {settings.status}
          </span>
        </div>
      </div>

      {/* Form Fields Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-4">
          {/* Publisher ID Field */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              AdSense Publisher ID <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              placeholder="pub-1234567890123456"
              value={publisherId}
              onChange={(e) => handlePublisherIdChange(e.target.value)}
              className={`w-full p-3.5 bg-slate-950 border rounded-xl text-xs font-mono text-emerald-400 placeholder-slate-600 focus:outline-none ${
                pubIdError ? 'border-rose-600 focus:border-rose-500' : 'border-slate-800 focus:border-emerald-500'
              }`}
            />
            {pubIdError ? (
              <p className="text-[11px] text-rose-400 font-mono flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{pubIdError}</span>
              </p>
            ) : (
              <p className="text-[11px] text-slate-500 font-mono">
                Format: <code className="text-slate-400">pub-XXXXXXXXXXXXXXXX</code> (Must contain exactly 16 digits).
              </p>
            )}
          </div>

          {/* Verification Code Field (Section 4) */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">
              Site Verification Meta Code (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. ca-pub-1234567890123456"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500">
              Rendered as <code className="text-slate-400">&lt;meta name=&quot;google-adsense-account&quot; content=&quot;...&quot;&gt;</code> in website head.
            </p>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={adsenseEnabled}
                onChange={(e) => setAdsenseEnabled(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <div>
                <span className="text-xs text-white font-bold block">Enable Google AdSense</span>
                <span className="text-[11px] text-slate-400">Allow AdSense script loading</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={autoAdsEnabled}
                onChange={(e) => setAutoAdsEnabled(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <div>
                <span className="text-xs text-white font-bold block">Enable Auto Ads (Section 8)</span>
                <span className="text-[11px] text-slate-400">Allow automated page placement</span>
              </div>
            </label>
          </div>
        </div>

        {/* Action Buttons (Section 2) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTestConfig}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold font-mono transition-colors"
            >
              Test Configuration
            </button>

            <button
              type="button"
              onClick={handleRemoveConfig}
              className="px-4 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-semibold font-mono transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Config</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {adsenseEnabled ? (
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="px-4 py-2 rounded-xl bg-amber-950 border border-amber-800 text-amber-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" />
                <span>Disable AdSense</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="px-4 py-2 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" />
                <span>Enable AdSense</span>
              </button>
            )}

            <Button onClick={() => handleSave()} disabled={saving || !!pubIdError} className="flex items-center gap-2 px-6">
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
