'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { getThinPagesReport } from '@/lib/db/growthStore';
import { ThinPageReport } from '@/lib/types';

export default function ThinPagesAuditPage() {
  const [reports, setReports] = useState<ThinPageReport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getThinPagesReport();
        setReports(data);
      } catch (err) {
        console.error('Failed to load thin pages audit:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading thin pages audit report...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Thin Pages & Taxonomy Quality Audit</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 29: Identify low-content categories, tags, topic hubs, and empty archives to protect index quality.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Page / Taxonomy Title</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Article Count</th>
                <th className="px-6 py-4 text-right">SEO Safeguard Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {r.title} <span className="text-slate-400 text-[11px]">({r.slug})</span>
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {r.type}
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {r.item_count} Articles
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      r.recommendation === 'NOINDEX'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {r.recommendation}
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
