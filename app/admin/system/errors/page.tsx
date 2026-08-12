'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck, Trash2 } from 'lucide-react';
import { getSystemErrors } from '@/lib/db/analyticsStore';
import { SystemError } from '@/lib/types';

export default function ErrorLogsPage() {
  const [errors, setErrors] = useState<SystemError[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getSystemErrors();
        setErrors(data);
      } catch (err) {
        console.error('Failed to load system errors:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading error logs...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Safe Application Error Telemetry</h2>
          </div>
          <p className="text-xs text-slate-400">
            Internal module error logs. Raw authentication tokens and secrets are strictly stripped.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Severity</th>
                <th className="px-4 py-4">Module</th>
                <th className="px-6 py-4">Error Message</th>
                <th className="px-6 py-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {errors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    No application errors logged. System is clean.
                  </td>
                </tr>
              ) : (
                errors.map((err) => (
                  <tr key={err.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        err.severity === 'CRITICAL' || err.severity === 'ERROR'
                          ? 'bg-rose-950 text-rose-300 border-rose-800'
                          : 'bg-amber-950 text-amber-300 border-amber-800'
                      }`}>
                        {err.severity}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-bold text-emerald-400">
                      {err.module}
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                      {err.message}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500 text-[11px]">
                      {new Date(err.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
