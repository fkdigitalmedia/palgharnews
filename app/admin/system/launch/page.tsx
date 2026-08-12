'use client';

import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, Layers, Server, Globe, DollarSign, Activity, Zap } from 'lucide-react';

export default function LaunchReadinessPage() {
  const launchChecklists = [
    {
      group: 'Infrastructure & Security',
      icon: Server,
      items: [
        { name: 'Database & RLS Policies', status: 'READY', note: 'Supabase PostgreSQL tables secured with RLS policies.' },
        { name: 'Server Authentication & Middleware', status: 'READY', note: 'Protected admin route middleware active.' },
        { name: 'Environment Variables & Secrets', status: 'READY', note: 'No hardcoded secrets; server-side keys only.' },
      ],
    },
    {
      group: 'Content & Editorial Integrity',
      icon: Layers,
      items: [
        { name: 'Taxonomy (Categories & Authors)', status: 'READY', note: 'Active categories & author profiles seeded.' },
        { name: 'Mandatory Legal Pages', status: 'READY', note: 'Privacy, Terms, Editorial, Corrections, Cookie Policy present.' },
        { name: 'News Feed Sources', status: 'READY', note: 'RSS endpoints configured with health checks.' },
      ],
    },
    {
      group: 'SEO & Google Indexing',
      icon: Globe,
      items: [
        { name: 'Canonical URLs & Hreflang', status: 'READY', note: 'Dynamic canonical and multilingual hreflang active.' },
        { name: 'Sitemaps & RSS Feeds', status: 'READY', note: 'Sitemap index and category RSS endpoints functioning.' },
        { name: 'NewsArticle Schema.org', status: 'READY', note: 'Structured JSON-LD schema rendered for news stories.' },
      ],
    },
    {
      group: 'Monetization & Ad Operations',
      icon: DollarSign,
      items: [
        { name: 'AdSense Configuration', status: 'READY', note: 'Script lazy-loading & placement switches ready.' },
        { name: 'Ad Placement Safety', status: 'READY', note: 'Ads excluded from admin, login, and draft pages.' },
      ],
    },
    {
      group: 'Automation & Cost Safety',
      icon: Zap,
      items: [
        { name: 'Global Automation Kill Switch', status: 'READY', note: 'Default state is OFF for safe production launch.' },
        { name: 'Auto-Publishing Safety Gate', status: 'READY', note: 'Content Quality Gate & hourly limit enforcement.' },
        { name: 'AI Budget & Rate Limits', status: 'READY', note: 'Daily & monthly AI cost caps configured.' },
      ],
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-serif font-bold text-white">Production Launch Readiness Checklist</h2>
        </div>
        <p className="text-xs text-slate-400">
          Section 46: End-to-end readiness assessment across infrastructure, content, SEO, monetization, analytics, and cost limits.
        </p>
      </div>

      <div className="space-y-6">
        {launchChecklists.map((group) => {
          const Icon = group.icon;
          return (
            <div key={group.group} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Icon className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-serif font-bold text-white">{group.group}</h3>
              </div>

              <div className="space-y-3 font-mono text-xs">
                {group.items.map((item) => (
                  <div key={item.name} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                    <div className="space-y-0.5">
                      <span className="font-bold text-white block">{item.name}</span>
                      <span className="text-[11px] text-slate-400 font-sans">{item.note}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 shrink-0 self-start sm:self-center">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
