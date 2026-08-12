'use client';

import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, AlertTriangle, XCircle, Info, RefreshCw } from 'lucide-react';
import { getSystemHealth } from '@/lib/db/analyticsStore';
import { SystemHealthStatus } from '@/lib/types';

export default function SystemHealthDashboardPage() {
  const [healthStatuses, setHealthStatuses] = useState<SystemHealthStatus[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const data = await getSystemHealth();
      setHealthStatuses(data);
    } catch (err) {
      console.error('Failed to load system health:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Checking infrastructure system health...
      </div>
    );
  }

  const healthyCount = healthStatuses.filter((s) => s.status === 'HEALTHY').length;
  const warningCount = healthStatuses.filter((s) => s.status === 'WARNING').length;

  return (
    <div className="space-y-8 font-sans">
      {/* Infrastructure Status Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Infrastructure Health Overview</h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time status monitor across core database, feed engines, AI providers, and SEO services.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-full font-mono text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
            {healthyCount} HEALTHY
          </span>
          {warningCount > 0 && (
            <span className="px-3 py-1.5 rounded-full font-mono text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
              {warningCount} WARNING
            </span>
          )}
          <button
            onClick={fetchHealth}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh System Health"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Services Grid (Section 27) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {healthStatuses.map((item) => {
          let badgeStyle = 'bg-slate-800 text-slate-400 border-slate-700';
          let Icon = Info;

          if (item.status === 'HEALTHY') {
            badgeStyle = 'bg-emerald-950 text-emerald-300 border-emerald-800';
            Icon = CheckCircle2;
          } else if (item.status === 'WARNING') {
            badgeStyle = 'bg-amber-950 text-amber-300 border-amber-800';
            Icon = AlertTriangle;
          } else if (item.status === 'ERROR') {
            badgeStyle = 'bg-rose-950 text-rose-300 border-rose-800';
            Icon = XCircle;
          }

          return (
            <div key={item.module} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-serif font-bold text-white">{item.module}</h3>
                <Icon className={`w-5 h-5 ${
                  item.status === 'HEALTHY' ? 'text-emerald-400' : item.status === 'WARNING' ? 'text-amber-400' : 'text-slate-500'
                }`} />
              </div>

              <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">{item.details}</p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${badgeStyle}`}>
                  {item.status}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Checked: {new Date(item.lastChecked).toLocaleTimeString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
