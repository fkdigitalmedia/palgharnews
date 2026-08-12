'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Rss, Save, ArrowLeft, ShieldAlert } from 'lucide-react';
import { saveSource, getCategories } from '@/lib/db/supabase';
import { Category, SourceType } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Card } from '@/components/ui/Card';

export default function NewSourcePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    website_url: '',
    rss_url: '',
    source_type: 'RSS' as SourceType,
    language: 'en',
    country: 'IN',
    default_category_id: '',
    attribution_text: '',
    fetch_interval_minutes: 15,
    is_active: true, // Default: Active = true
    ai_enabled: false, // Default: AI Processing = false
    auto_publish_enabled: false, // Default: Auto Publish = false
  });

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.website_url || !formData.rss_url) {
      alert('Source name, website URL, and feed URL are required.');
      return;
    }

    setSaving(true);
    await saveSource({
      ...formData,
      attribution_text: formData.attribution_text || `Source: ${formData.name}`,
    });

    setSaving(false);
    alert('New News Source channel registered successfully!');
    router.push('/admin/sources');
  };

  return (
    <div className="space-y-6 font-sans max-w-3xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Sources
        </button>
        <h1 className="text-xl font-bold font-serif text-white flex items-center gap-2">
          <Rss className="w-5 h-5 text-brand-400" /> Add New News Source Channel
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Channel Configuration
          </h3>

          <Input
            label="Source Name"
            placeholder="e.g. TechCrunch News"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Website URL"
              placeholder="https://techcrunch.com"
              value={formData.website_url}
              onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
              required
            />
            <Input
              label="Feed URL (RSS / Atom)"
              placeholder="https://techcrunch.com/feed/"
              value={formData.rss_url}
              onChange={(e) => setFormData({ ...formData, rss_url: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Source Format</label>
              <select
                value={formData.source_type}
                onChange={(e) => setFormData({ ...formData, source_type: e.target.value as SourceType })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
              >
                <option value="RSS">RSS 2.0 / 1.0</option>
                <option value="ATOM">Atom 1.0</option>
                <option value="JSON_API">JSON API (Future Phase)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Fetch Interval</label>
              <select
                value={formData.fetch_interval_minutes}
                onChange={(e) => setFormData({ ...formData, fetch_interval_minutes: parseInt(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
                <option value={180}>3 hours</option>
                <option value={360}>6 hours</option>
                <option value={720}>12 hours</option>
                <option value={1440}>24 hours</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Default Category</label>
              <select
                value={formData.default_category_id}
                onChange={(e) => setFormData({ ...formData, default_category_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
              >
                <option value="">None (Uncategorized)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Attribution Text"
            placeholder="Source: TechCrunch (Original Publisher)"
            value={formData.attribution_text}
            onChange={(e) => setFormData({ ...formData, attribution_text: e.target.value })}
          />
        </Card>

        {/* Toggles & Defaults */}
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Default Ingestion Rules
          </h3>

          <Switch
            label="Channel Active"
            description="Enable or disable scheduled feed fetching for this source channel."
            checked={formData.is_active}
            onChange={(checked) => setFormData({ ...formData, is_active: checked })}
          />

          <Switch
            label="AI Processing (Phase 3)"
            description="Allow AI fact extraction and original drafting on imported items."
            checked={formData.ai_enabled}
            onChange={(checked) => setFormData({ ...formData, ai_enabled: checked })}
          />

          <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800/60 text-amber-300 text-xs space-y-2">
            <Switch
              label="Automatic Publishing"
              description="NEVER enabled by default. Imported articles require human editor review before public deployment."
              checked={formData.auto_publish_enabled}
              onChange={(checked) => setFormData({ ...formData, auto_publish_enabled: checked })}
            />
          </div>
        </Card>

        <Button type="submit" isLoading={saving} className="px-6 py-2.5">
          <Save className="w-4 h-4 mr-2" /> Save Source Channel
        </Button>
      </form>
    </div>
  );
}
