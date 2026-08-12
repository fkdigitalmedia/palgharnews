'use client';

import React from 'react';
import { Clock, CheckCircle2, RefreshCw } from 'lucide-react';

export default function CronMonitoringPage() {
  const cronJobs = [
    { name: 'Feed Fetcher Engine', schedule: '*/15 * * * *', lastRun: '15 mins ago', nextRun: 'In 5 mins', status: 'HEALTHY', duration: '3.2s' },
    { name: 'AI Processing Queue', schedule: '*/5 * * * *', lastRun: '2 mins ago', nextRun: 'In 3 mins', status: 'HEALTHY', duration: '1.8s' },
    { name: 'Scheduled Publisher', schedule: '* * * * *', lastRun: '1 min ago', nextRun: 'In 1 min', status: 'HEALTHY', duration: '0.4s' },
    { name: 'Sitemap & RSS Update', schedule: '0 * * * *', lastRun: '45 mins ago', nextRun: 'In 15 mins', status: 'HEALTHY', duration: '2.1s' },
  ];

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-400" />
            <h2 className="text-xl font-serif font-bold text-white">Cron Task Schedule & Execution Telemetry</h2>
          </div>
          <p className="text-xs text-slate-400">
            Monitor automated background cron executions and execution durations.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Cron Job</th>
                <th className="px-4 py-4">Schedule</th>
                <th className="px-4 py-4">Last Run</th>
                <th className="px-4 py-4">Next Run</th>
                <th className="px-4 py-4">Duration</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {cronJobs.map((cj) => (
                <tr key={cj.name} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {cj.name}
                  </td>
                  <td className="px-4 py-4 text-emerald-400 font-bold">
                    {cj.schedule}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {cj.lastRun}
                  </td>
                  <td className="px-4 py-4 text-slate-400">
                    {cj.nextRun}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {cj.duration}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {cj.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
