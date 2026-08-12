'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Layers,
  Tag,
  Users,
  FileCheck,
  Rss,
  Activity,
  Bot,
  Sparkles,
  Briefcase,
  DollarSign,
  PieChart,
  Search,
  Settings,
  Sliders,
  ShieldCheck,
  ExternalLink,
  Zap,
  Share2,
  Globe,
  HelpCircle,
  TrendingUp,
  FolderTree,
  Calendar,
  X,
  LucideIcon,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  phase?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export function AdminSidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  const navigationGroups: NavGroup[] = [
    {
      group: 'Overview',
      items: [
        { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      group: 'Content & Newsroom',
      items: [
        { label: 'Articles', href: '/admin/articles', icon: FileText, phase: 'Phase 4' },
        { label: 'Review Queue', href: '/admin/review', icon: FileCheck, phase: 'Phase 4' },
        { label: 'Categories', href: '/admin/categories', icon: Layers, phase: 'Phase 4' },
        { label: 'Tags', href: '/admin/tags', icon: Tag, phase: 'Phase 4' },
        { label: 'Authors', href: '/admin/authors', icon: Users, phase: 'Phase 4' },
      ],
    },
    {
      group: 'Sources',
      items: [
        { label: 'Sources', href: '/admin/sources', icon: Rss, phase: 'Phase 2' },
        { label: 'Feed Logs', href: '/admin/feed-logs', icon: Activity, phase: 'Phase 2' },
      ],
    },
    {
      group: 'AI Engine',
      items: [
        { label: 'AI Newsroom', href: '/admin/ai/newsroom', icon: Sparkles, phase: 'Phase 13' },
        { label: 'AI Providers', href: '/admin/ai/settings', icon: Bot, phase: 'Phase 3' },
        { label: 'AI Prompts', href: '/admin/ai/prompts', icon: Sparkles, phase: 'Phase 3' },
        { label: 'AI Jobs', href: '/admin/ai/jobs', icon: Briefcase, phase: 'Phase 3' },
      ],
    },
    {
      group: 'SEO & Monetization',
      items: [
        { label: 'SEO Controls', href: '/admin/seo', icon: Search, phase: 'Phase 6' },
        { label: 'Organic Growth', href: '/admin/seo/growth', icon: TrendingUp, phase: 'Phase 11' },
        { label: 'Topic Hubs', href: '/admin/topics', icon: FolderTree, phase: 'Phase 11' },
        { label: 'Content Calendar', href: '/admin/content-calendar', icon: Calendar, phase: 'Phase 11' },
        { label: 'AdSense & Ads', href: '/admin/monetization', icon: DollarSign, phase: 'Phase 7' },
      ],
    },
    {
      group: 'Automation & Distribution',
      items: [
        { label: 'Newsroom Automation', href: '/admin/automation', icon: Zap, phase: 'Phase 9' },
        { label: 'Article Translations', href: '/admin/translations', icon: Globe, phase: 'Phase 9' },
        { label: 'Language Settings', href: '/admin/settings/languages', icon: Globe, phase: 'Phase 9' },
        { label: 'Social Distribution', href: '/admin/distribution', icon: Share2, phase: 'Phase 9' },
      ],
    },
    {
      group: 'Intelligence & Health',
      items: [
        { label: 'Analytics & Traffic', href: '/admin/analytics', icon: PieChart, phase: 'Phase 8' },
        { label: 'System Monitoring', href: '/admin/system', icon: Activity, phase: 'Phase 8' },
        { label: 'Dead Letter Queue', href: '/admin/system/dead-letters', icon: Activity, phase: 'Phase 14' },
      ],
    },
    {
      group: 'System & Scaling',
      items: [
        { label: 'Feature Flags', href: '/admin/system/flags', icon: Sliders, phase: 'Phase 14' },
        { label: 'Maintenance Mode', href: '/admin/system/maintenance', icon: ShieldCheck, phase: 'Phase 14' },
        { label: 'Media Auditor', href: '/admin/system/media', icon: Settings, phase: 'Phase 14' },
        { label: 'Publishing Settings', href: '/admin/settings/publishing', icon: Sliders, phase: 'Phase 4' },
        { label: 'Site Settings', href: '/admin/settings', icon: Settings, phase: 'Phase 1' },
        { label: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck, phase: 'Phase 1' },
        { label: 'Help & Guide', href: '/admin/help', icon: HelpCircle, phase: 'Phase 10' },
      ],
    },
  ];

  const sidebarContent = (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-full font-sans shrink-0">
      <div>
        {/* Branding Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-600 flex items-center justify-center text-white font-black font-serif text-sm shadow">
              PK
            </div>
            <div>
              <span className="font-bold text-white text-sm block font-serif tracking-tight">PALGHAR CMS</span>
              <span className="text-[10px] text-brand-400 font-mono">Phase 4 Editorial</span>
            </div>
          </Link>
          {onCloseMobile && (
            <button onClick={onCloseMobile} className="md:hidden text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Item Groups */}
        <div className="p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-140px)] no-scrollbar">
          {navigationGroups.map((group) => (
            <div key={group.group} className="space-y-1">
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                {group.group}
              </span>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-md'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.phase && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                        {item.phase}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-brand-400" />
          <span>View Public Website</span>
        </Link>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:block h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-slate-950/80 backdrop-blur flex">
          {sidebarContent}
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
}
