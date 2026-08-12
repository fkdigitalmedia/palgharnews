'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  DollarSign,
  Layers,
  Users,
  Briefcase,
  Image as ImageIcon,
  Award,
  Link2,
  PieChart,
  Inbox,
} from 'lucide-react';

const tabs = [
  { href: '/admin/monetization', label: 'Overview', icon: DollarSign, exact: true },
  { href: '/admin/monetization/inventory', label: 'Ad Inventory', icon: Layers },
  { href: '/admin/monetization/advertisers', label: 'Advertisers', icon: Users },
  { href: '/admin/monetization/campaigns', label: 'Campaigns', icon: Briefcase },
  { href: '/admin/monetization/creatives', label: 'Ad Creatives', icon: ImageIcon },
  { href: '/admin/monetization/sponsored', label: 'Sponsored Content', icon: Award },
  { href: '/admin/monetization/affiliate', label: 'Affiliate Links', icon: Link2 },
  { href: '/admin/monetization/revenue', label: 'Revenue Tracking', icon: PieChart },
  { href: '/admin/monetization/leads', label: 'Advertiser Leads', icon: Inbox },
];

export default function AdminMonetizationLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl font-sans">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-serif font-bold text-white">
              Advanced Monetization & Direct Advertising Hub
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Manage AdSense, direct advertiser campaigns, approved creatives, sponsored content, affiliate links, and revenue entries.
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
