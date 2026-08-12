'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  Activity,
  FileText,
  Code,
  Globe,
  Settings,
  ShieldCheck,
} from 'lucide-react';

const tabs = [
  { href: '/admin/seo', label: 'SEO Audit Dashboard', icon: Activity, exact: true },
  { href: '/admin/seo/indexing', label: 'Indexing Monitor', icon: Search },
  { href: '/admin/seo/robots', label: 'Robots Management', icon: FileText },
  { href: '/admin/seo/schema-test', label: 'Schema Test', icon: Code },
  { href: '/admin/seo/search-console', label: 'Search Console', icon: Globe },
  { href: '/admin/seo/settings', label: 'Global Settings', icon: Settings },
];

export default function AdminSEOLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-brand-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              SEO & Google Search Infrastructure
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Centralized SEO configuration, dynamic XML sitemaps, RSS feeds, structured data validation, and crawl diagnostics.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-800">
        {tabs.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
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

      {/* Main Tab Content */}
      <div>{children}</div>
    </div>
  );
}
