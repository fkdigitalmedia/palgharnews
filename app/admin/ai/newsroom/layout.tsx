'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sparkles,
  Layers,
  AlertTriangle,
  CheckCircle2,
  FileCheck,
  Bot,
  Search,
} from 'lucide-react';

const tabs = [
  { href: '/admin/ai/newsroom', label: 'Newsroom Overview', icon: Sparkles, exact: true },
  { href: '/admin/ai/stories', label: 'Story Clusters', icon: Layers },
  { href: '/admin/ai/contradictions', label: 'Contradictions Queue', icon: AlertTriangle },
  { href: '/admin/ai/fact-check', label: 'Fact-Check Assistant', icon: CheckCircle2 },
  { href: '/admin/ai/corrections', label: 'Article Corrections', icon: FileCheck },
];

export default function AINewsroomLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-brand-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              Advanced AI Newsroom, Story Intelligence & Fact-Checking
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Multi-source story clustering, evidence fact extraction, contradiction detection, and editorial review assistants.
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none font-sans">
        {tabs.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Content */}
      <div>{children}</div>
    </div>
  );
}
