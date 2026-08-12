'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Zap, Power, Rss, Bot, Eye, Layers, Globe, Share2, Bell, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { getAutomationSettings } from '@/lib/db/automationStore';
import { AutomationSettings } from '@/lib/types';

export default function AutomationDashboardPage() {
  const [settings, setSettings] = useState<AutomationSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await getAutomationSettings();
        setSettings(res);
      } catch (err) {
        console.error('Failed to load automation settings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading automation dashboard...
      </div>
    );
  }

  const modules = [
    { name: 'Feed Automation', enabled: settings.global_automation_enabled, lastRun: '15 mins ago', nextRun: 'In 5 mins', success: 12, failures: 0, icon: Rss, color: 'text-sky-400' },
    { name: 'AI Processing Queue', enabled: settings.global_automation_enabled && settings.auto_ai_processing, lastRun: '2 mins ago', nextRun: 'In 3 mins', success: 24, failures: 1, icon: Bot, color: 'text-emerald-400' },
    { name: 'Editorial Review Gate', enabled: true, lastRun: 'Real-time', nextRun: 'Continuous', success: 38, failures: 0, icon: Eye, color: 'text-amber-400' },
    { name: 'Publishing Automation', enabled: settings.global_automation_enabled && settings.auto_publish, lastRun: '1 hour ago', nextRun: 'Disabled (Requires Trust)', success: 0, failures: 0, icon: Layers, color: 'text-rose-400' },
    { name: 'Multilingual Translation', enabled: true, lastRun: '2 hours ago', nextRun: 'On Demand', success: 8, failures: 0, icon: Globe, color: 'text-indigo-400' },
    { name: 'Social Distribution', enabled: false, lastRun: '1 hour ago', nextRun: 'Draft Mode', success: 3, failures: 0, icon: Share2, color: 'text-brand-400' },
    { name: 'Notification Center', enabled: true, lastRun: 'Real-time', nextRun: 'Continuous', success: 15, failures: 0, icon: Bell, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Global Kill Switch Status Card (Section 43) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Power className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Global Automation Master Switch</h2>
          </div>
          <p className="text-xs text-slate-400">
            Current Status: {settings.global_automation_enabled ? 'ENABLED (ACTIVE)' : 'DISABLED (OFF BY DEFAULT)'}
          </p>
        </div>

        <Link
          href="/admin/automation/controls"
          className="px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold transition-all shadow-lg shadow-amber-600/30 flex items-center gap-2 shrink-0"
        >
          <span>Configure Global Switch</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Modules Status Grid (Section 1) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <div key={mod.name} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`w-5 h-5 ${mod.color}`} />
                  <h3 className="text-base font-serif font-bold text-white">{mod.name}</h3>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                    mod.enabled
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {mod.enabled ? 'ACTIVE' : 'OFF'}
                </span>
              </div>

              <div className="space-y-1 font-mono text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Last Run:</span>
                  <span className="text-slate-200">{mod.lastRun}</span>
                </div>
                <div className="flex justify-between">
                  <span>Next Run:</span>
                  <span className="text-slate-200">{mod.nextRun}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800 font-mono text-xs">
                <span className="text-emerald-400 font-bold">{mod.success} Passed</span>
                <span className={mod.failures > 0 ? 'text-rose-400 font-bold' : 'text-slate-500'}>
                  {mod.failures} Failed
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
