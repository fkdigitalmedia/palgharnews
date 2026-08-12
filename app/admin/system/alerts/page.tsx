'use client';

import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { getSystemAlerts } from '@/lib/db/analyticsStore';
import { SystemAlert } from '@/lib/types';

export default function SystemAlertsPage() {
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getSystemAlerts();
        setAlerts(data);
      } catch (err) {
        console.error('Failed to load system alerts:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleResolve = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, is_resolved: true, resolved_at: new Date().toISOString() } : a))
    );
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading system alerts...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">System Alerts & Warning Issues</h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time infrastructure warnings and operational alerts requiring administrator attention.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 font-mono bg-slate-900 border border-slate-800 rounded-3xl">
            No system alerts pending. Infrastructure is 100% operational.
          </div>
        ) : (
          alerts.map((a) => (
            <div
              key={a.id}
              className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                a.is_resolved
                  ? 'bg-slate-900/40 border-slate-800 opacity-60'
                  : a.severity === 'CRITICAL'
                  ? 'bg-rose-950/40 border-rose-800'
                  : 'bg-amber-950/40 border-amber-800'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                    a.severity === 'CRITICAL' ? 'bg-rose-900 text-white' : 'bg-amber-900 text-white'
                  }`}>
                    {a.severity}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">[{a.module}]</span>
                  <h3 className="text-sm font-bold text-white">{a.title}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{a.message}</p>
                <span className="text-[10px] font-mono text-slate-500 block pt-1">
                  Logged: {new Date(a.created_at).toLocaleString()}
                </span>
              </div>

              {!a.is_resolved ? (
                <button
                  onClick={() => handleResolve(a.id)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Mark Resolved</span>
                </button>
              ) : (
                <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Resolved
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
