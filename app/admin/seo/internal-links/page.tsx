'use client';

import React, { useEffect, useState } from 'react';
import { Link2, CheckCircle2, XCircle, Eye, ArrowRight } from 'lucide-react';
import { getInternalLinkSuggestions, updateInternalLinkStatus } from '@/lib/db/growthStore';
import { InternalLinkSuggestion } from '@/lib/types';

export default function InternalLinksPage() {
  const [suggestions, setSuggestions] = useState<InternalLinkSuggestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getInternalLinkSuggestions();
        setSuggestions(data);
      } catch (err) {
        console.error('Failed to load internal link suggestions:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAction = async (id: string, status: 'ACCEPTED' | 'REJECTED' | 'IGNORED') => {
    const updated = await updateInternalLinkStatus(id, status);
    if (updated) {
      setSuggestions((prev) => prev.map((s) => (s.id === id ? updated : s)));
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading internal linking engine...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-xl font-serif font-bold text-white">Internal Linking Engine</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 10, 11, 12: Contextual link suggestions evaluated by topic recency and keyword relevance.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Source Article</th>
                <th className="px-4 py-4">Suggested Anchor Text</th>
                <th className="px-6 py-4">Target Article</th>
                <th className="px-4 py-4">Relevance</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {suggestions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white max-w-xs line-clamp-1">
                    {s.source_article_title || s.source_article_id}
                  </td>
                  <td className="px-4 py-4 font-bold text-amber-400">
                    &quot;{s.suggested_anchor}&quot;
                  </td>
                  <td className="px-6 py-4 text-sky-400 max-w-xs line-clamp-1">
                    {s.target_article_title || s.target_article_id}
                  </td>
                  <td className="px-4 py-4 font-bold text-emerald-400">
                    {Math.round(s.relevance_score * 100)}%
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      s.status === 'ACCEPTED'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : s.status === 'REJECTED'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleAction(s.id, 'ACCEPTED')}
                      className="px-3 py-1 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[10px]"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleAction(s.id, 'REJECTED')}
                      className="px-3 py-1 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-[10px]"
                    >
                      Reject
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
