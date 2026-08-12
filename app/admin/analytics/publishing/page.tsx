'use client';

import React from 'react';
import { Layers, ArrowDown, CheckCircle2, FileText, Bot, Eye, ShieldCheck, Clock } from 'lucide-react';

export default function PublishingFunnelPage() {
  const funnelSteps = [
    { label: '1. Articles Imported', count: 45, icon: FileText, color: 'text-sky-400', bg: 'bg-sky-950/40 border-sky-800' },
    { label: '2. AI Drafts Generated', count: 38, icon: Bot, color: 'text-emerald-400', bg: 'bg-emerald-950/40 border-emerald-800' },
    { label: '3. Under Editorial Review', count: 12, icon: Eye, color: 'text-amber-400', bg: 'bg-amber-950/40 border-amber-800' },
    { label: '4. Articles Approved', count: 26, icon: ShieldCheck, color: 'text-indigo-400', bg: 'bg-indigo-950/40 border-indigo-800' },
    { label: '5. Articles Published', count: 24, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-950/40 border-emerald-800' },
  ];

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-brand-400" />
          <h2 className="text-xl font-serif font-bold text-white">Editorial Publishing Funnel</h2>
        </div>
        <p className="text-xs text-slate-400">
          Trace content lifecycle conversion from raw feed ingestion to published public news.
        </p>
      </div>

      {/* Visual Funnel Stack */}
      <div className="space-y-3">
        {funnelSteps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <React.Fragment key={step.label}>
              <div className={`p-5 rounded-2xl border flex items-center justify-between shadow-lg transition-all ${step.bg}`}>
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${step.color}`} />
                  <span className="text-sm font-bold text-white font-mono">{step.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-serif font-extrabold font-mono ${step.color}`}>
                    {step.count}
                  </span>
                  <span className="text-xs text-slate-400">items</span>
                </div>
              </div>
              {idx < funnelSteps.length - 1 && (
                <div className="flex justify-center py-1">
                  <ArrowDown className="w-4 h-4 text-slate-600" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
