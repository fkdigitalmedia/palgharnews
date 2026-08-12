'use client';

import React, { useState } from 'react';
import { Cpu, RefreshCw, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

interface SystemJob {
  id: string;
  name: string;
  type: 'FEED' | 'AI' | 'PUBLISHING' | 'SEO';
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'RETRYING';
  attempts: number;
  maxAttempts: number;
  lastRun: string;
  details: string;
}

const mockJobsList: SystemJob[] = [
  { id: 'job-1', name: 'Palghar Times RSS Ingestion', type: 'FEED', status: 'COMPLETED', attempts: 1, maxAttempts: 3, lastRun: new Date(Date.now() - 1000 * 60 * 15).toISOString(), details: 'Ingested 12 articles cleanly' },
  { id: 'job-2', name: 'AI Draft Generation (art-104)', type: 'AI', status: 'COMPLETED', attempts: 1, maxAttempts: 3, lastRun: new Date(Date.now() - 1000 * 60 * 45).toISOString(), details: 'Gemini Flash rewrite successful' },
  { id: 'job-3', name: 'Scheduled Article Auto-Publisher', type: 'PUBLISHING', status: 'COMPLETED', attempts: 1, maxAttempts: 3, lastRun: new Date(Date.now() - 1000 * 60 * 120).toISOString(), details: 'Published 2 scheduled articles' },
  { id: 'job-4', name: 'Dynamic XML Sitemap Generator', type: 'SEO', status: 'COMPLETED', attempts: 1, maxAttempts: 3, lastRun: new Date(Date.now() - 1000 * 60 * 300).toISOString(), details: 'Re-indexed 64 URLs' },
  { id: 'job-5', name: 'Legacy Feed Retry Sync', type: 'FEED', status: 'FAILED', attempts: 2, maxAttempts: 3, lastRun: new Date(Date.now() - 1000 * 60 * 600).toISOString(), details: '504 Gateway Timeout on remote host' },
];

export default function JobMonitoringPage() {
  const [jobs, setJobs] = useState<SystemJob[]>(mockJobsList);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const handleRetryJob = (id: string) => {
    setRetryingId(id);
    setTimeout(() => {
      setJobs((prev) =>
        prev.map((j) => {
          if (j.id === id) {
            return {
              ...j,
              attempts: j.attempts + 1,
              status: 'COMPLETED',
              details: 'Manual retry succeeded cleanly',
              lastRun: new Date().toISOString(),
            };
          }
          return j;
        })
      );
      setRetryingId(null);
    }, 1500);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Background Job Queue & Retries</h2>
          </div>
          <p className="text-xs text-slate-400">
            Monitor background execution queues for feeds, AI processing, scheduled publishing, and SEO sitemaps.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Job Name</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Attempts</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Last Execution</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white">{job.name}</div>
                    <div className="text-[11px] text-slate-400">{job.details}</div>
                  </td>
                  <td className="px-4 py-4 font-bold text-sky-400">
                    {job.type}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {job.attempts} / {job.maxAttempts}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      job.status === 'COMPLETED'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : job.status === 'FAILED'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-400 text-[11px]">
                    {new Date(job.lastRun).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {job.status === 'FAILED' && job.attempts < job.maxAttempts && (
                      <button
                        onClick={() => handleRetryJob(job.id)}
                        disabled={retryingId === job.id}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1.5 ml-auto shadow-lg shadow-emerald-600/30"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${retryingId === job.id ? 'animate-spin' : ''}`} />
                        <span>{retryingId === job.id ? 'Retrying...' : 'Retry Job'}</span>
                      </button>
                    )}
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
