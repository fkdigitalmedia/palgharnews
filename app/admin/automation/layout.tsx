'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Zap,
  Sliders,
  ShieldCheck,
  Rss,
  CheckCircle2,
  FileText,
  Power,
  Globe,
  Share2,
} from 'lucide-react';

const tabs = [
  { href: '/admin/automation', label: 'Overview', icon: Zap, exact: true },
  { href: '/admin/automation/rules', label: 'Rule Engine', icon: Sliders },
  { href: '/admin/automation/controls', label: 'Global & Kill Switch', icon: Power },
  { href: '/admin/automation/sources', label: 'Trusted Sources', icon: Rss },
  { href: '/admin/automation/quality-gate', label: 'Quality Gate', icon: ShieldCheck },
  { href: '/admin/automation/logs', label: 'Automation Logs', icon: FileText },
];

export default function AdminAutomationLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl font-sans">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              Newsroom Automation & Content Pipeline Engine
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Rules engine, trusted source automation, content quality gates, and safety kill switches.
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
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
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
