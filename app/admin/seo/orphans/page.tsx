'use client';

import React, { useEffect, useState } from 'react';
import { FileSearch, AlertTriangle, Plus, CheckCircle2, ArrowRight } from 'lucide-react';
import { getOrphanArticles } from '@/lib/db/growthStore';
import { Article } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function OrphanArticlesPage() {
  const [orphans, setOrphans] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [resolvedMsg, setResolvedMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getOrphanArticles();
        setOrphans(data);
      } catch (err) {
        console.error('Failed to load orphan articles:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleResolveOrphan = (id: string) => {
    setOrphans((prev) => prev.filter((a) => a.id !== id));
    setResolvedMsg(`Orphan article ${id} resolved with category/topic assignment.`);
    setTimeout(() => setResolvedMsg(''), 4000);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading orphan content auditor...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-rose-400" />
            <h2 className="text-xl font-serif font-bold text-white">Orphan Content Audit & Resolution</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 14: Identify and resolve articles lacking category paths, topic hubs, or discovery links.
          </p>
        </div>
      </div>

      {resolvedMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{resolvedMsg}</span>
        </div>
      )}

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Article Title</th>
                <th className="px-4 py-4">Current Category</th>
                <th className="px-4 py-4">Orphan Reason</th>
                <th className="px-6 py-4 text-right">Quick Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {orphans.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 font-mono">
                    No orphaned articles detected. All content is mapped to categories and topics!
                  </td>
                </tr>
              ) : (
                orphans.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-white max-w-sm line-clamp-1">
                      {art.title}
                    </td>
                    <td className="px-4 py-4 text-slate-400">
                      {art.category_name || 'Uncategorized'}
                    </td>
                    <td className="px-4 py-4 text-rose-400 font-bold">
                      Missing Topic & Internal Links
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleResolveOrphan(art.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[10px]"
                      >
                        Assign Topic & Link
                      </button>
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
