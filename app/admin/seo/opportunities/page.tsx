'use client';

import React, { useEffect, useState } from 'react';
import { Lightbulb, Plus, CheckCircle2, Search } from 'lucide-react';
import { getContentOpportunities } from '@/lib/db/growthStore';
import { ContentOpportunity } from '@/lib/types';

export default function ContentOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<ContentOpportunity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMsg, setActionMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getContentOpportunities();
        setOpportunities(data);
      } catch (err) {
        console.error('Failed to load content opportunities:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleCreateIdea = (query: string) => {
    setActionMsg(`Content idea created for query "${query}". Added to Content Calendar.`);
    setTimeout(() => setActionMsg(''), 4000);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading zero-result search opportunities...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Content Gap & Zero-Result Search Opportunities</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 16 & 17: Detect unaddressed internal search queries and map them to editorial content ideas.
          </p>
        </div>
      </div>

      {actionMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionMsg}</span>
        </div>
      )}

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Search Query Signal</th>
                <th className="px-4 py-4">Internal Demand Signal</th>
                <th className="px-4 py-4">Coverage Status</th>
                <th className="px-4 py-4">Suggested Editorial Action</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {opportunities.map((opp, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    &quot;{opp.query}&quot;
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {opp.search_demand_signal} Search Events
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      opp.existing_coverage
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-rose-950 text-rose-300 border-rose-800'
                    }`}>
                      {opp.existing_coverage ? 'COVERED' : 'GAP DETECTED'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {opp.suggested_action}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleCreateIdea(opp.query)}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px]"
                    >
                      + Create Content Idea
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
