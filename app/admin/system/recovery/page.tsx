'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle2, ShieldCheck, Play, XCircle } from 'lucide-react';
import { getSystemJobs, retrySystemJob } from '@/lib/db/analyticsStore';
import { SystemJob } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function JobRecoveryPage() {
  const [jobs, setJobs] = useState<SystemJob[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMsg, setActionMsg] = useState<string>('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getSystemJobs();
      setJobs(data);
    } catch (err) {
      console.error('Failed to load system jobs for recovery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRetryJob = async (id: string) => {
    setActionMsg(`Retrying job ${id}...`);
    await retrySystemJob(id);
    await loadData();
    setActionMsg(`Job ${id} retried successfully.`);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleForceFail = (id: string) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: 'FAILED', error_message: 'Manually aborted by admin.' } : j)));
    setActionMsg(`Job ${id} marked as failed.`);
    setTimeout(() => setActionMsg(''), 3000);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading stuck job recovery utility...
      </div>
    );
  }

  const stuckJobs = jobs.filter((j) => j.status === 'PROCESSING' || j.status === 'RETRYING');

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Stuck Job Recovery & Queue Maintenance</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 18: Safely inspect, retry, or release background jobs stuck in processing or retrying state.
          </p>
        </div>
      </div>

      {actionMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Stuck Jobs Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Stuck / Processing Jobs</span>
          <div className="text-2xl font-bold text-amber-400">{stuckJobs.length}</div>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Total Tracked Queue Jobs</span>
          <div className="text-2xl font-bold text-white">{jobs.length}</div>
        </div>
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400">Max Retry Attempts</span>
          <div className="text-2xl font-bold text-emerald-400">3 Limit</div>
        </div>
      </div>

      {/* Queue Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Job Name</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Attempts</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {jobs.map((j) => (
                <tr key={j.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {j.job_name}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {j.job_type}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      j.status === 'COMPLETED'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : j.status === 'FAILED'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800 animate-pulse'
                    }`}>
                      {j.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {j.retry_count} / {j.max_retries}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleRetryJob(j.id)}
                      disabled={j.retry_count >= j.max_retries}
                      className="px-3 py-1 rounded-xl bg-amber-950 hover:bg-amber-900 border border-amber-800 text-amber-300 font-bold text-[10px] disabled:opacity-50"
                    >
                      Retry Job
                    </button>
                    <button
                      onClick={() => handleForceFail(j.id)}
                      className="px-3 py-1 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-[10px]"
                    >
                      Force Fail
                    </button>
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
