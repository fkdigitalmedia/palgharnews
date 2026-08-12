'use client';

import React from 'react';
import { HelpCircle, BookOpen, Rss, Bot, FileText, CheckCircle2, DollarSign, Zap, RefreshCw } from 'lucide-react';

export default function AdminHelpPage() {
  const guides = [
    {
      title: '1. Registering & Monitoring RSS News Sources',
      icon: Rss,
      content: 'Navigate to Admin → Sources → Add Source. Enter the website name, RSS/Atom feed URL, and fetch interval. Use "Test Feed" to verify XML parsing before saving.',
    },
    {
      title: '2. Automatic & Manual Feed Ingestion',
      icon: RefreshCw,
      content: 'Click "Fetch Feeds Now" on the Sources dashboard or rely on background cron tasks. Articles undergo duplicate detection before entering the review queue.',
    },
    {
      title: '3. AI Content Processing & Draft Generation',
      icon: Bot,
      content: 'Configure provider API keys in Admin → AI → Providers. Select a factual rewrite prompt in Admin → AI → Prompts. Queue imported feed items for structured extraction.',
    },
    {
      title: '4. Editorial Fact Review & Version Editing',
      icon: FileText,
      content: 'Inspect AI uncertainty alerts and extracted facts in Admin → Editorial Review. Use the WYSIWYG editor to adjust content, assign categories, and update featured images.',
    },
    {
      title: '5. Article Publishing & Scheduling',
      icon: CheckCircle2,
      content: 'Approve articles for immediate publication or set a future timestamp under "Schedule Post". Scheduled jobs publish automatically at the specified time.',
    },
    {
      title: '6. AdSense & Monetization Management',
      icon: DollarSign,
      content: 'Configure Publisher ID under Admin → Monetization → AdSense. Control global kill switches and toggle placements for Leaderboard, In-Article, and Sidebar units.',
    },
    {
      title: '7. Newsroom Automation Rules',
      icon: Zap,
      content: 'Define conditional WHEN / THEN rules in Admin → Automation → Rules. Keep Global Automation OFF until trusted sources and quality gates are verified.',
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-brand-400" />
          <h2 className="text-xl font-serif font-bold text-white">Admin Newsroom Practical Guide & Manual</h2>
        </div>
        <p className="text-xs text-slate-400">
          Section 52: Short, practical instructions for daily newsroom operations, AI workflows, and system troubleshooting.
        </p>
      </div>

      <div className="space-y-4">
        {guides.map((g) => {
          const Icon = g.icon;
          return (
            <div key={g.title} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <Icon className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-serif font-bold text-white">{g.title}</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{g.content}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
