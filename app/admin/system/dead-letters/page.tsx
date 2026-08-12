'use client';

import React, { useEffect, useState } from 'react';
import { AlertOctagon, RotateCcw, CheckCircle2, ShieldAlert } from 'lucide-react';
import { getDeadLetterJobs, retryDeadLetterJob } from '@/lib/db/scalingStore';
import { SystemQueueJob } from '@/lib/types';

export default function DeadLettersPage() {
  const [jobs, setJobs] = useState<SystemQueueJob[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [msg, setMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getDeadLetterJobs();
        setJobs(data);
      } catch (err) {
        console.error('Failed to load dead letter jobs:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleRetry = async (jobId: string) => {
    const updated = await retryDeadLetterJob(jobId);
    if (updated) {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setMsg(`Job ${jobId} re-queued successfully.`);
      setTimeout(() => setMsg(''), 4000);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading Dead Letter Queue...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-400" />
            <h2 className="text-xl font-serif font-bold text-white">Dead Letter Queue Inspector</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 8: Dead Letter Queue (DLQ) holding jobs that exceeded maximum retry attempts.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 text-slate-400 font-mono text-xs space-y-2">
          <ShieldAlert className="w-8 h-8 text-emerald-400 mx-auto" />
          <p className="text-white font-bold">Dead Letter Queue is Empty</p>
          <p className="text-slate-500">No failed worker jobs require manual intervention.</p>
        </div>
      ) : (
        <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-4">Job ID</th>
                  <th className="px-4 py-4">Type</th>
                  <th className="px-4 py-4">Priority</th>
                  <th className="px-4 py-4">Attempts</th>
                  <th className="px-6 py-4">Failure Error Reason</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">
                      {job.id}
                    </td>
                    <td className="px-4 py-4 font-bold text-brand-300">
                      {job.type}
                    </td>
                    <td className="px-4 py-4 text-amber-400 font-bold">
                      {job.priority}
                    </td>
                    <td className="px-4 py-4 text-rose-400 font-bold">
                      {job.attempts} / {job.max_attempts}
                    </td>
                    <td className="px-6 py-4 text-rose-300 max-w-sm leading-relaxed">
                      {job.error_message || 'Unknown error'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleRetry(job.id)}
                        className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold flex items-center gap-1.5 ml-auto text-[10px]"
                      >
                        <RotateCcw className="w-3 h-3" /> Retry Job
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
