'use client';

import React from 'react';
import { Activity, CheckCircle, Clock } from 'lucide-react';

export default function SystemJobsPage() {
  const jobs = [
    { id: 'job-1', type: 'FEED_FETCH', status: 'COMPLETED', attempts: 1, created: '5 mins ago' },
    { id: 'job-2', type: 'DUPLICATE_CHECK', status: 'COMPLETED', attempts: 1, created: '5 mins ago' },
    { id: 'job-3', type: 'AI_PROCESS', status: 'COMPLETED', attempts: 1, created: '4 mins ago' },
    { id: 'job-4', type: 'ARTICLE_PUBLISH', status: 'COMPLETED', attempts: 1, created: '2 hours ago' },
    { id: 'job-5', type: 'SITEMAP_UPDATE', status: 'COMPLETED', attempts: 1, created: '2 hours ago' },
    { id: 'job-6', type: 'RSS_UPDATE', status: 'COMPLETED', attempts: 1, created: '2 hours ago' },
  ];

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
          <Activity className="w-6 h-6 text-brand-400" /> System Jobs & Fetch Logs
        </h1>
        <p className="text-xs text-slate-400">Monitor background cron processes, feed ingestion, and AI generation tasks.</p>
      </div>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-3.5">Job Type</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Attempts</th>
              <th className="p-3.5 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {jobs.map((j) => (
              <tr key={j.id} className="hover:bg-slate-800/40">
                <td className="p-3.5 font-mono font-bold text-white">{j.type}</td>
                <td className="p-3.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-950 text-emerald-400 border border-emerald-800">
                    {j.status}
                  </span>
                </td>
                <td className="p-3.5 font-mono">{j.attempts} / 3</td>
                <td className="p-3.5 text-right text-slate-400">{j.created}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
