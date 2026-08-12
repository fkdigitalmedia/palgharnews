'use client';

import React, { useState } from 'react';
import { Settings, Save, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Card } from '@/components/ui/Card';

export default function AISettingsPage() {
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [config, setConfig] = useState({
    default_provider: 'OpenAI',
    default_model: 'gpt-4o-mini',
    fallback_enabled: true,
    default_writing_mode: 'STANDARD',
    default_language: 'en',
    human_review_required: true, // MUST default to TRUE (Section 6)
    max_article_words: 1500,
    min_article_words: 150,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setToast('AI Configuration saved successfully!');
      setTimeout(() => setToast(null), 3000);
    }, 400);
  };

  return (
    <div className="space-y-6 font-sans max-w-3xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-brand-400" /> AI Processing Configuration
          </h1>
          <p className="text-xs text-slate-400">
            Global AI model defaults, writing mode length boundaries, and human review requirements.
          </p>
        </div>
      </div>

      {toast && (
        <div className="p-4 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {toast}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Model & Fallback Defaults
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Default AI Provider</label>
              <select
                value={config.default_provider}
                onChange={(e) => setConfig({ ...config, default_provider: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
              >
                <option value="OpenAI">OpenAI</option>
                <option value="Gemini">Gemini</option>
                <option value="OpenRouter">OpenRouter</option>
                <option value="DeepSeek">DeepSeek</option>
              </select>
            </div>

            <Input
              label="Default Model Identifier"
              value={config.default_model}
              onChange={(e) => setConfig({ ...config, default_model: e.target.value })}
              required
            />
          </div>

          <Switch
            label="Automatic Fallback Chain"
            description="If primary provider fails or hits rate limits, try remaining enabled providers by priority order."
            checked={config.fallback_enabled}
            onChange={(checked) => setConfig({ ...config, fallback_enabled: checked })}
          />
        </Card>

        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Writing Mode & Editorial Safety
          </h3>

          <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-800/60 text-amber-300 text-xs">
            <Switch
              label="Human Editor Review Required"
              description="MUST BE ENABLED. All AI-generated drafts are assigned status = PENDING_REVIEW and require admin approval before publication."
              checked={config.human_review_required}
              onChange={(checked) => setConfig({ ...config, human_review_required: checked })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Default Writing Mode</label>
              <select
                value={config.default_writing_mode}
                onChange={(e) => setConfig({ ...config, default_writing_mode: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
              >
                <option value="BREAKING">BREAKING (150–300 words)</option>
                <option value="SHORT">SHORT (300–500 words)</option>
                <option value="STANDARD">STANDARD (600–900 words)</option>
                <option value="DETAILED">DETAILED (1000–1500 words)</option>
              </select>
            </div>

            <Input
              label="Default Language"
              value={config.default_language}
              onChange={(e) => setConfig({ ...config, default_language: e.target.value })}
            />
          </div>
        </Card>

        <Button type="submit" isLoading={saving} className="px-6 py-2.5">
          <Save className="w-4 h-4 mr-2" /> Save AI Configuration
        </Button>
      </form>
    </div>
  );
}
