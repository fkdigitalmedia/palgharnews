'use client';

import React, { useEffect, useState } from 'react';
import { Rss, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { getSources, updateSource } from '@/lib/db/supabase';
import { Source } from '@/lib/types';

export default function TrustedSourcesPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSources = async () => {
    setLoading(true);
    try {
      const data = await getSources();
      setSources(data);
    } catch (err) {
      console.error('Failed to fetch sources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const handleToggleTrusted = async (src: Source) => {
    const updated = await updateSource(src.id, {
      trusted_for_automation: !src.trusted_for_automation,
    });
    if (updated) {
      setSources((prev) => prev.map((s) => (s.id === src.id ? updated : s)));
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading trusted source settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Trusted Source Mode</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 6: Only explicitly designated trusted sources can trigger automated AI processing and routing rules.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Source Name</th>
                <th className="px-4 py-4">Feed URL</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Trusted Automation Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {sources.map((src) => (
                <tr key={src.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {src.name}
                  </td>
                  <td className="px-4 py-4 text-slate-400 font-mono text-[11px] line-clamp-1 max-w-xs">
                    {src.feed_url}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      src.is_active ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {src.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleToggleTrusted(src)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-bold border transition-all flex items-center gap-1.5 ml-auto ${
                        src.trusted_for_automation
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800 shadow-lg shadow-emerald-950/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{src.trusted_for_automation ? 'TRUSTED (AUTOMATED)' : 'UNTRUSTED (MANUAL ONLY)'}</span>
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
