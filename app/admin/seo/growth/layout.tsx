'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  TrendingUp,
  FolderTree,
  Link2,
  FileSearch,
  Lightbulb,
  AlertTriangle,
  CornerUpRight,
  Calendar,
} from 'lucide-react';

const tabs = [
  { href: '/admin/seo/growth', label: 'Growth Dashboard', icon: TrendingUp, exact: true },
  { href: '/admin/topics', label: 'Topic Management', icon: FolderTree },
  { href: '/admin/seo/internal-links', label: 'Internal Links', icon: Link2 },
  { href: '/admin/seo/orphans', label: 'Orphan Content', icon: FileSearch },
  { href: '/admin/seo/opportunities', label: 'Content Gaps', icon: Lightbulb },
  { href: '/admin/seo/thin-pages', label: 'Thin Pages Audit', icon: AlertTriangle },
  { href: '/admin/seo/redirects', label: 'Redirect Rules', icon: CornerUpRight },
  { href: '/admin/content-calendar', label: 'Content Calendar', icon: Calendar },
];

export default function AdminGrowthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl font-sans">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              Advanced SEO, Google Discover & Organic Growth
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Topical authority, internal linking engine, orphan content resolution, thin-page audits, and editorial planning.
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
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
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
