'use client';

import React, { useEffect, useState } from 'react';
import { Cpu, Plus, CheckCircle2, AlertTriangle, ShieldCheck, Key, RefreshCw, Trash2, Edit } from 'lucide-react';
import { getAIProviders, saveAIProvider } from '@/lib/db/supabase';
import { AIProviderConfig } from '@/lib/types';
import { maskApiKey } from '@/lib/ai/promptInjectionGuard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const initialDraft: Partial<AIProviderConfig> = {
  name: 'OpenAI GPT-4o',
  provider: 'OpenAI',
  api_key: '',
  default_model: 'gpt-4o-mini',
  priority: 1,
  is_enabled: true,
};

export default function AIProvidersPage() {
  const [providers, setProviders] = useState<AIProviderConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Partial<AIProviderConfig>>(initialDraft);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    setLoading(true);
    const data = await getAIProviders();
    setProviders(data);
    setLoading(false);
  };

  const handleTestConnection = async (prov: AIProviderConfig) => {
    setTestingId(prov.id);
    try {
      const res = await fetch('/api/ai/test-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider_id: prov.id,
          provider: prov.name,
          api_key: prov.api_key || 'sk-demo-key-12345',
          model: prov.default_model,
        }),
      });
      const json = await res.json();
      if (json.status === 'CONNECTED') {
        alert(`Connection Test Succeeded!\n${json.message}\nMasked Key: ${json.maskedKey}`);
      } else {
        alert(`Connection Test Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`Test error: ${err.message}`);
    } finally {
      setTestingId(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProvider.name) return;

    await saveAIProvider({
      ...editingProvider,
      is_enabled: editingProvider.is_enabled ?? true,
    });

    setShowModal(false);
    loadProviders();
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-brand-400" /> AI Provider Management
          </h1>
          <p className="text-xs text-slate-400">
            Configure OpenAI, Gemini, OpenRouter, and DeepSeek credentials with priority fallbacks.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => { setEditingProvider({ name: 'New Provider', provider: 'OpenAI', priority: providers.length + 1, is_enabled: true, default_model: 'gpt-4o-mini' }); setShowModal(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Add AI Provider
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading AI providers...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {providers.map((p) => {
            const masked = maskApiKey(p.api_key);
            return (
              <Card key={p.id} className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-950 border border-brand-800 flex items-center justify-center font-bold text-brand-300 text-lg">
                      #{p.priority}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">{p.name}</h3>
                      <span className="text-xs text-slate-400 font-mono">Provider: {p.name}</span>
                    </div>
                  </div>
                  <Badge variant={p.is_enabled ? 'success' : 'neutral'}>
                    {p.is_enabled ? 'ENABLED' : 'DISABLED'}
                  </Badge>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-400">API Key:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Key className="w-3 h-3" /> {masked}
                    </span>
                  </div>

                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-400">Default Model:</span>
                    <span className="text-white font-semibold">{p.default_model}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestConnection(p)}
                    isLoading={testingId === p.id}
                  >
                    Test Connection
                  </Button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setEditingProvider(p); setShowModal(true); }}
                      className="p-1.5 text-brand-400 hover:text-brand-300"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold font-serif text-white">Configure AI Provider</h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <Input
                label="Provider Name"
                value={editingProvider.name || ''}
                onChange={(e) => setEditingProvider({ ...editingProvider, name: e.target.value })}
                required
              />

              <Input
                label="API Key (Server-Side Only)"
                type="password"
                placeholder="sk-..."
                value={editingProvider.api_key || ''}
                onChange={(e) => setEditingProvider({ ...editingProvider, api_key: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Default Model"
                  value={editingProvider.default_model || ''}
                  onChange={(e) => setEditingProvider({ ...editingProvider, default_model: e.target.value })}
                  required
                />
                <Input
                  label="Priority Rank"
                  type="number"
                  value={editingProvider.priority || 1}
                  onChange={(e) => setEditingProvider({ ...editingProvider, priority: parseInt(e.target.value) })}
                  required
                />
              </div>

              <Switch
                label="Enable Provider"
                checked={!!editingProvider.is_enabled}
                onChange={(checked) => setEditingProvider({ ...editingProvider, is_enabled: checked })}
              />

              <div className="flex justify-end gap-3 pt-3">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Provider</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
