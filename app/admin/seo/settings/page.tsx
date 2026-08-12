'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle2, Globe, Layout, ShieldCheck } from 'lucide-react';
import { getSEOSettings, updateSEOSettings } from '@/lib/db/seoSettings';
import { SEOSettings } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function GlobalSEOSettingsPage() {
  const [form, setForm] = useState<SEOSettings | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      const res = await getSEOSettings();
      setForm(res);
    }
    loadData();
  }, []);

  if (!form) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading global SEO configuration...
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    try {
      await updateSEOSettings(form);
      setSuccessMsg('Global SEO Settings updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to update SEO settings:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl font-sans">
      {/* 1. Global Site Metadata Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-brand-400" />
            <span>Site Identity & Base Canonicals</span>
          </h2>
          <p className="text-xs text-slate-400">
            Define default production site parameters used across all meta tags, canonical links, and social cards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Site Title</label>
            <input
              type="text"
              value={form.site_title}
              onChange={(e) => setForm({ ...form, site_title: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Canonical Base URL (Production Domain)</label>
            <input
              type="url"
              value={form.canonical_base_url}
              onChange={(e) => setForm({ ...form, canonical_base_url: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 font-mono"
              required
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Site Description</label>
            <textarea
              rows={2}
              value={form.site_description}
              onChange={(e) => setForm({ ...form, site_description: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Default Meta Title Fallback</label>
            <input
              type="text"
              value={form.default_meta_title}
              onChange={(e) => setForm({ ...form, default_meta_title: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Default Meta Description Fallback</label>
            <input
              type="text"
              value={form.default_meta_description}
              onChange={(e) => setForm({ ...form, default_meta_description: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>
      </div>

      {/* 2. Title Template Configuration Card (Section 3) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <Layout className="w-5 h-5 text-brand-400" />
            <span>Title Templates</span>
          </h2>
          <p className="text-xs text-slate-400">
            Configure dynamic title formats using placeholders: <code className="text-brand-300 font-mono">{'{article_title}'}</code>, <code className="text-brand-300 font-mono">{'{category_name}'}</code>, <code className="text-brand-300 font-mono">{'{author_name}'}</code>, <code className="text-brand-300 font-mono">{'{tag_name}'}</code>, <code className="text-brand-300 font-mono">{'{site_name}'}</code>.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Homepage Title Format</label>
            <input
              type="text"
              value={form.title_template_homepage}
              onChange={(e) => setForm({ ...form, title_template_homepage: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Article Title Format</label>
            <input
              type="text"
              value={form.title_template_article}
              onChange={(e) => setForm({ ...form, title_template_article: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Category Title Format</label>
            <input
              type="text"
              value={form.title_template_category}
              onChange={(e) => setForm({ ...form, title_template_category: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">Author Title Format</label>
              <input
                type="text"
                value={form.title_template_author}
                onChange={(e) => setForm({ ...form, title_template_author: e.target.value })}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold text-slate-300">Tag Title Format</label>
              <input
                type="text"
                value={form.title_template_tag}
                onChange={(e) => setForm({ ...form, title_template_tag: e.target.value })}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. OpenGraph & Social Media Branding Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-400" />
            <span>Organization & Social Media Defaults</span>
          </h2>
          <p className="text-xs text-slate-400">
            Open Graph and Twitter/X metadata card defaults.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Organization Legal Name</label>
            <input
              type="text"
              value={form.organization_name}
              onChange={(e) => setForm({ ...form, organization_name: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Twitter / X Handle</label>
            <input
              type="text"
              value={form.twitter_handle}
              onChange={(e) => setForm({ ...form, twitter_handle: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Default Site OG Image URL</label>
            <input
              type="text"
              value={form.default_og_image}
              onChange={(e) => setForm({ ...form, default_og_image: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-300">Organization Logo URL</label>
            <input
              type="text"
              value={form.organization_logo}
              onChange={(e) => setForm({ ...form, organization_logo: e.target.value })}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* System Toggles */}
        <div className="pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.sitemap_enabled}
              onChange={(e) => setForm({ ...form, sitemap_enabled: e.target.checked })}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            <span className="text-xs text-slate-200 font-semibold">Enable XML Sitemap</span>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.rss_enabled}
              onChange={(e) => setForm({ ...form, rss_enabled: e.target.checked })}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            <span className="text-xs text-slate-200 font-semibold">Enable RSS Feeds</span>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.robots_enabled}
              onChange={(e) => setForm({ ...form, robots_enabled: e.target.checked })}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            <span className="text-xs text-slate-200 font-semibold">Enable robots.txt</span>
          </label>
        </div>
      </div>

      {/* Save bar */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 border border-slate-800">
        {successMsg ? (
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-500">Settings persist to database singleton record.</span>
        )}

        <Button type="submit" disabled={saving} className="flex items-center gap-2 px-8">
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Global SEO Settings'}</span>
        </Button>
      </div>
    </form>
  );
}
