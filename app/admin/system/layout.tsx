'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Bell,
  Clock,
  Trash2,
  ShieldCheck,
  RefreshCw,
  Download,
  Rocket,
} from 'lucide-react';

const tabs = [
  { href: '/admin/system', label: 'System Health', icon: Activity, exact: true },
  { href: '/admin/system/errors', label: 'Error Logs', icon: AlertTriangle },
  { href: '/admin/system/jobs', label: 'Job Monitoring', icon: Cpu },
  { href: '/admin/system/recovery', label: 'Job Recovery', icon: RefreshCw },
  { href: '/admin/system/export', label: 'Metadata Export', icon: Download },
  { href: '/admin/system/deployment', label: 'Deployment Matrix', icon: Rocket },
  { href: '/admin/system/launch', label: 'Launch Readiness', icon: ShieldCheck },
  { href: '/admin/system/alerts', label: 'Alerts', icon: Bell },
  { href: '/admin/system/cron', label: 'Cron Monitoring', icon: Clock },
  { href: '/admin/system/retention', label: 'Data Retention', icon: Trash2 },
];

export default function AdminSystemLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl font-sans">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              System Health & Operational Monitoring
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Real-time infrastructure health, background job monitors, error logs, and system alert management.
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
