'use client';

import React, { useEffect, useState } from 'react';
import { Sliders, Save, CheckCircle2, ShieldCheck, Globe, UserCheck, Layers } from 'lucide-react';
import { getPublishingSettings, updatePublishingSettings, getAuthors, getCategories } from '@/lib/db/supabase';
import { PublishingSettings, Author, Category } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export default function PublishingSettingsPage() {
  const [settings, setSettings] = useState<PublishingSettings | null>(null);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    Promise.all([getPublishingSettings(), getAuthors(), getCategories()]).then(([st, auts, cats]) => {
      setSettings(st);
      setAuthors(auts);
      setCategories(cats);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    await updatePublishingSettings(settings);
    setSaving(false);
    setSavedSuccess(true);

    setTimeout(() => setSavedSuccess(false), 3000);
  };

  if (!settings) {
    return <div className="p-12 text-center text-slate-400 text-xs">Loading publishing settings...</div>;
  }

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Sliders className="w-6 h-6 text-brand-400" /> Newsroom Publishing Settings
          </h1>
          <p className="text-xs text-slate-400">
            Configure server-side authorization policies, review enforcement, and default assignments.
          </p>
        </div>

        {savedSuccess && (
          <span className="px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Settings Saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-6 text-xs">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-400" /> Editorial Review & Enforcement Policies
          </h3>

          <div className="space-y-4">
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.require_approval}
                onChange={(e) => setSettings({ ...settings, require_approval: e.target.checked })}
                className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-500"
              />
              <div>
                <span className="font-bold text-white block">Require Editorial Approval Before Publishing</span>
                <p className="text-slate-400 text-[11px]">
                  When enabled, articles must be explicitly marked APPROVED by an editor before they can be published live. Enforced server-side.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allow_scheduling}
                onChange={(e) => setSettings({ ...settings, allow_scheduling: e.target.checked })}
                className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-500"
              />
              <div>
                <span className="font-bold text-white block">Allow Scheduled Future Publishing</span>
                <p className="text-slate-400 text-[11px]">
                  Enables editors to schedule articles for automated background publishing at a specific date and time.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.require_source_attribution}
                onChange={(e) => setSettings({ ...settings, require_source_attribution: e.target.checked })}
                className="mt-0.5 rounded border-slate-700 bg-slate-900 text-brand-500"
              />
              <div>
                <span className="font-bold text-white block">Mandatory Source Attribution</span>
                <p className="text-slate-400 text-[11px]">
                  Prevents publishing articles if source attribution or original feed links are missing.
                </p>
              </div>
            </label>
          </div>
        </Card>

        <Card className="p-6 space-y-6 text-xs">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-brand-400" /> Default Assignments & Mandatory Validation Rules
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-400 mb-1">Default Author Assignment</label>
              <select
                value={settings.default_author_id || ''}
                onChange={(e) => setSettings({ ...settings, default_author_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              >
                <option value="">Select Default Author</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-400 mb-1">Default Category Assignment</label>
              <select
                value={settings.default_category_id || ''}
                onChange={(e) => setSettings({ ...settings, default_category_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              >
                <option value="">Select Default Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-400 mb-1">Default Publishing Timezone</label>
              <input
                type="text"
                value={settings.default_timezone || 'Asia/Kolkata'}
                onChange={(e) => setSettings({ ...settings, default_timezone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
              />
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" /> Save Publishing Settings
          </button>
        </div>
      </form>
    </div>
  );
}
