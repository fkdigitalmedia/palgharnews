import React from 'react';
import { FileText, CheckCircle, Clock, Rss, Bot, Eye, Server } from 'lucide-react';
import { SystemStatusCard } from '@/components/admin/SystemStatusCard';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function AdminDashboardPage() {
  const cards = [
    { label: 'Total Articles', count: '0', detail: 'Unimplemented (Phase 4)', icon: FileText },
    { label: 'Published', count: '0', detail: 'Unimplemented (Phase 4)', icon: CheckCircle },
    { label: 'Pending Review', count: '0', detail: 'Unimplemented (Phase 4)', icon: Clock },
    { label: 'Active Sources', count: '0', detail: 'Unimplemented (Phase 2)', icon: Rss },
    { label: 'AI Jobs', count: '0', detail: 'Unimplemented (Phase 3)', icon: Bot },
    { label: 'Today\'s Views', count: '0', detail: 'Unimplemented (Phase 8)', icon: Eye },
  ];

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">Phase 1 Foundation Dashboard</h1>
          <p className="text-xs text-slate-400">
            System status monitoring, environment validation, and module availability tracking.
          </p>
        </div>
        <Badge variant="brand">PHASE 1 ACTIVE</Badge>
      </div>

      {/* Metrics Cards displaying 0 / Planned Module state */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
                <span>{c.label}</span>
                <Icon className="w-4 h-4 text-brand-400" />
              </div>
              <div className="text-3xl font-extrabold text-white font-mono">{c.count}</div>
              <p className="text-[11px] text-slate-400 font-mono">{c.detail}</p>
            </Card>
          );
        })}
      </div>

      {/* System Status Section */}
      <SystemStatusCard />
    </div>
  );
}
