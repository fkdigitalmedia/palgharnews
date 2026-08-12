'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Rss, Save, ArrowLeft } from 'lucide-react';
import { getSources, saveSource, getCategories } from '@/lib/db/supabase';
import { Source, Category, SourceType } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Card } from '@/components/ui/Card';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditSourcePage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [source, setSource] = useState<Partial<Source>>({});

  useEffect(() => {
    Promise.all([getSources(), getCategories()]).then(([srcs, cats]) => {
      const found = srcs.find((s) => s.id === id);
      if (found) setSource(found);
      setCategories(cats);
    });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await saveSource({
      ...source,
      id,
    });
    setSaving(false);
    alert('Source channel updated successfully!');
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
        <h1 className="text-xl font-bold font-serif text-white">Edit News Source Channel</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-4">
          <Input
            label="Source Name"
            value={source.name || ''}
            onChange={(e) => setSource({ ...source, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Website URL"
              value={source.website_url || ''}
              onChange={(e) => setSource({ ...source, website_url: e.target.value })}
              required
            />
            <Input
              label="Feed URL"
              value={source.rss_url || ''}
              onChange={(e) => setSource({ ...source, rss_url: e.target.value })}
              required
            />
          </div>

          <Input
            label="Attribution Text"
            value={source.attribution_text || ''}
            onChange={(e) => setSource({ ...source, attribution_text: e.target.value })}
          />
        </Card>

        <Card className="space-y-4">
          <Switch
            label="Channel Active"
            checked={!!source.is_active}
            onChange={(checked) => setSource({ ...source, is_active: checked })}
          />

          <Switch
            label="AI Processing (Phase 3)"
            checked={!!source.ai_enabled}
            onChange={(checked) => setSource({ ...source, ai_enabled: checked })}
          />

          <Switch
            label="Auto Publish"
            checked={!!source.auto_publish_enabled}
            onChange={(checked) => setSource({ ...source, auto_publish_enabled: checked })}
          />
        </Card>

        <Button type="submit" isLoading={saving} className="px-6 py-2.5">
          <Save className="w-4 h-4 mr-2" /> Update Source
        </Button>
      </form>
    </div>
  );
}
