'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { getSingletonSiteSettings, updateSingletonSiteSettings, SiteSettingsRecord } from '@/lib/db/settings';
import { logAuditEvent } from '@/lib/db/audit';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Card } from '@/components/ui/Card';

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getSingletonSiteSettings().then((res) => {
      setSettings(res);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    if (!settings.site_name.trim()) {
      alert('Site name cannot be empty.');
      return;
    }

    setSaving(true);
    const updated = await updateSingletonSiteSettings(settings);
    setSettings(updated);

    await logAuditEvent({
      action: 'SETTINGS_UPDATED',
      entityType: 'site_settings',
      entityId: settings.id,
      metadata: { site_name: settings.site_name, maintenance_mode: settings.maintenance_mode },
    });

    setSaving(false);
    showToast('Site settings successfully saved & persisted!');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (loading || !settings) {
    return <div className="p-8 text-xs text-slate-400">Loading site settings...</div>;
  }

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-brand-400" /> Platform Site Settings
          </h1>
          <p className="text-xs text-slate-400">
            Global publication settings, branding metadata, and maintenance mode controls.
          </p>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2 shadow-lg animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Maintenance Mode Controls */}
        <Card className={settings.maintenance_mode ? 'bg-amber-950/40 border-amber-800' : ''}>
          <div className="space-y-4">
            <Switch
              label="System Maintenance Mode"
              description="When enabled, public visitors see a maintenance message screen while admins retain full CMS access."
              checked={settings.maintenance_mode}
              onChange={(checked) => setSettings({ ...settings, maintenance_mode: checked })}
            />

            {settings.maintenance_mode && (
              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Maintenance Notice Message</label>
                <textarea
                  rows={2}
                  value={settings.maintenance_message || ''}
                  onChange={(e) => setSettings({ ...settings, maintenance_message: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                />
              </div>
            )}
          </div>
        </Card>

        {/* General Site Config */}
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            General Site Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Publication Name"
              value={settings.site_name}
              onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
              required
            />

            <Input
              label="Default Timezone"
              value={settings.default_timezone}
              onChange={(e) => setSettings({ ...settings, default_timezone: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Site Description</label>
            <textarea
              rows={3}
              value={settings.site_description}
              onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Site Logo Image URL"
              value={settings.logo_url || ''}
              onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
              placeholder="/logo.png"
            />

            <Input
              label="Favicon URL"
              value={settings.favicon_url || ''}
              onChange={(e) => setSettings({ ...settings, favicon_url: e.target.value })}
              placeholder="/favicon.ico"
            />
          </div>
        </Card>

        <Button type="submit" isLoading={saving} className="px-6 py-2.5">
          <Save className="w-4 h-4 mr-2" /> Save Site Settings
        </Button>
      </form>
    </div>
  );
}
