'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { getContradictions, updateContradictionStatus } from '@/lib/db/aiNewsroomStore';
import { ArticleContradiction } from '@/lib/types';

export default function ContradictionsQueuePage() {
  const [contradictions, setContradictions] = useState<ArticleContradiction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getContradictions();
        setContradictions(data);
      } catch (err) {
        console.error('Failed to load contradictions queue:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAction = async (id: string, status: 'VERIFIED_A' | 'VERIFIED_B' | 'IGNORED') => {
    const updated = await updateContradictionStatus(id, status);
    if (updated) {
      setContradictions((prev) => prev.map((c) => (c.id === id ? updated : c)));
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading contradiction queue...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h2 className="text-xl font-serif font-bold text-white">Contradictions & Discrepancy Queue</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 10 & 11: Flag conflicting claims across multiple sources. AI highlights potential discrepancies without automated decisions.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Source Claim A</th>
                <th className="px-6 py-4">Conflicting Claim B</th>
                <th className="px-4 py-4">Discrepancy Notes</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Human Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {contradictions.map((con) => (
                <tr key={con.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-rose-300 max-w-xs leading-relaxed">
                    {con.claim_a}
                  </td>
                  <td className="px-6 py-4 font-bold text-amber-300 max-w-xs leading-relaxed">
                    {con.claim_b}
                  </td>
                  <td className="px-4 py-4 text-slate-400">
                    {con.notes || 'N/A'}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                      {con.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleAction(con.id, 'VERIFIED_A')}
                      className="px-3 py-1 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[10px]"
                    >
                      Verify A
                    </button>
                    <button
                      onClick={() => handleAction(con.id, 'VERIFIED_B')}
                      className="px-3 py-1 rounded-xl bg-amber-950 hover:bg-amber-900 border border-amber-800 text-amber-300 font-bold text-[10px]"
                    >
                      Verify B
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
