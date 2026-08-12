'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Cpu, Layers, Activity, CheckCircle2, ShieldCheck, ArrowRight, DollarSign } from 'lucide-react';
import { getAIProviders, getAIPrompts } from '@/lib/db/supabase';
import { AIProviderConfig, AIPrompt } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function AIDashboardPage() {
  const [providers, setProviders] = useState<AIProviderConfig[]>([]);
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAIProviders(), getAIPrompts()]).then(([provs, prmpts]) => {
      setProviders(provs);
      setPrompts(prmpts);
      setLoading(false);
    });
  }, []);

  const activeProvider = providers.find((p) => p.is_enabled) || providers[0];

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-brand-400" /> AI News Engine Dashboard
          </h1>
          <p className="text-xs text-slate-400">
            Multi-provider AI orchestration, prompt versioning, fact extraction safety, and job analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin/ai/providers">
            <Button variant="outline" size="sm">
              <Cpu className="w-3.5 h-3.5 mr-1" /> Providers
            </Button>
          </Link>
          <Link href="/admin/ai/prompts">
            <Button variant="primary" size="sm">
              <Layers className="w-3.5 h-3.5 mr-1" /> Prompts ({prompts.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="space-y-2">
          <span className="text-slate-400 text-xs font-semibold block">Active Primary Provider</span>
          <div className="text-xl font-bold text-white flex items-center gap-2">
            <span>{activeProvider?.name || 'OpenAI'}</span>
            <Badge variant="success">READY</Badge>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Model: {activeProvider?.default_model || 'gpt-4o-mini'}</span>
        </Card>

        <Card className="space-y-2">
          <span className="text-slate-400 text-xs font-semibold block">Fallback Chain</span>
          <div className="text-xl font-bold text-white flex items-center gap-2">
            <span>{providers.filter((p) => p.is_enabled).length} Providers</span>
          </div>
          <span className="text-[11px] text-emerald-400 font-mono">Priority Fallback Enabled</span>
        </Card>

        <Card className="space-y-2">
          <span className="text-slate-400 text-xs font-semibold block">Total Tokens Today</span>
          <div className="text-2xl font-extrabold text-white font-mono">14,250</div>
          <span className="text-[11px] text-slate-400 font-mono">In: 5,400 | Out: 8,850</span>
        </Card>

        <Card className="space-y-2">
          <span className="text-slate-400 text-xs font-semibold block">Estimated AI Cost</span>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono">$0.0061</div>
          <span className="text-[11px] text-slate-400 font-mono">Model Pricing Abstraction</span>
        </Card>
      </div>

      {/* Active Providers Table */}
      <Card className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center justify-between">
          <span>Configured AI Providers & Fallback Chain</span>
          <Link href="/admin/ai/providers" className="text-brand-400 hover:underline text-xs">Manage All</Link>
        </h3>

        <div className="divide-y divide-slate-800 text-xs">
          {providers.map((p) => (
            <div key={p.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-white">
                  {p.priority}
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{p.name}</h4>
                  <span className="text-slate-400 text-[11px] font-mono">Model: {p.default_model}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Badge variant={p.is_enabled ? 'success' : 'neutral'}>
                  {p.is_enabled ? 'ENABLED' : 'DISABLED'}
                </Badge>
                <span className="text-slate-400 font-mono">Priority #{p.priority}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
