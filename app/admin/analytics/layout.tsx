'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Globe,
  FileText,
  TrendingUp,
  FolderTree,
  Rss,
  Bot,
  Layers,
  Search,
  Zap,
  SearchCheck,
  LineChart,
  DollarSign,
} from 'lucide-react';

const tabs = [
  { href: '/admin/analytics', label: 'Overview', icon: BarChart3, exact: true },
  { href: '/admin/analytics/google-analytics', label: 'Google Analytics', icon: Globe },
  { href: '/admin/analytics/articles', label: 'Article Performance', icon: FileText },
  { href: '/admin/analytics/trending', label: 'Trending Engine', icon: TrendingUp },
  { href: '/admin/analytics/categories', label: 'Category Performance', icon: FolderTree },
  { href: '/admin/analytics/sources', label: 'Source Performance', icon: Rss },
  { href: '/admin/analytics/ai', label: 'AI Usage & Costs', icon: Bot },
  { href: '/admin/analytics/publishing', label: 'Publishing Funnel', icon: Layers },
  { href: '/admin/analytics/search', label: 'Search Analytics', icon: Search },
  { href: '/admin/analytics/realtime', label: 'Real-Time Data', icon: Zap },
  { href: '/admin/analytics/search-console', label: 'Search Console', icon: SearchCheck },
  { href: '/admin/analytics/seo', label: 'SEO Organic', icon: LineChart },
  { href: '/admin/analytics/monetization', label: 'Ad Performance', icon: DollarSign },
];

export default function AdminAnalyticsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl font-sans">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-brand-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              Traffic Intelligence & System Analytics
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Real data telemetry across articles, sources, AI costs, search queries, and infrastructure performance.
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs Grid / Scroll */}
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
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Main Content */}
      <div>{children}</div>
    </div>
  );
}
