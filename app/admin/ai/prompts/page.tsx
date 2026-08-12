'use client';

import React, { useEffect, useState } from 'react';
import { Layers, Plus, CheckCircle2, History, Edit, Sparkles } from 'lucide-react';
import { getAIPrompts, saveAIPrompt } from '@/lib/db/supabase';
import { AIPrompt } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function AIPromptsPage() {
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAIPrompts().then((data) => {
      setPrompts(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-brand-400" /> Versioned AI Prompt Templates
          </h1>
          <p className="text-xs text-slate-400">
            Audit-reproducible version tracking (v1, v2, v3) for fact extraction, news rewriting, and SEO prompt templates.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {prompts.map((p) => (
          <Card key={p.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">{p.title}</h3>
                <Badge variant="brand">Version v{(p as any).version || 1}</Badge>
                <Badge variant={p.is_active ? 'success' : 'neutral'}>
                  {p.is_active ? 'ACTIVE' : 'INACTIVE'}
                </Badge>
              </div>
              <span className="text-xs font-mono text-slate-400">Type: {p.prompt_type}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block mb-1">System Prompt Template:</span>
                <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-slate-300 font-mono text-[11px] whitespace-pre-wrap">
                  {p.system_prompt}
                </pre>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-1">User Prompt Template:</span>
                <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-brand-300 font-mono text-[11px] whitespace-pre-wrap">
                  {p.user_prompt_template}
                </pre>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
