'use client';

import React, { useEffect, useState } from 'react';
import { Search, AlertCircle, Download, HelpCircle } from 'lucide-react';
import { getSearchEvents } from '@/lib/db/analyticsStore';
import { SearchEvent } from '@/lib/types';
import { exportToCSV } from '@/lib/utils/csvExporter';

export default function SearchAnalyticsPage() {
  const [searchEvents, setSearchEvents] = useState<SearchEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getSearchEvents();
        setSearchEvents(data);
      } catch (err) {
        console.error('Failed to load search events:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const zeroResultSearches = searchEvents.filter((se) => se.result_count === 0);

  const handleExportCSV = () => {
    const rows = searchEvents.map((se) => [
      se.query,
      se.result_count,
      se.clicked_article_id ? 'Yes' : 'No',
      se.created_at,
    ]);
    exportToCSV('search_analytics', ['Search Query', 'Results Count', 'Article Clicked', 'Timestamp'], rows);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading search analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Overview Card */}
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Public Search Query Telemetry</h2>
          </div>
          <p className="text-xs text-slate-400">
            Track user search intent without collecting invasive personal identifiers.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-colors flex items-center gap-2"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Zero-Result Search Opportunities (Section 19) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-400" />
          <span>Zero-Result Search Opportunities (Content Gaps)</span>
        </h3>
        <p className="text-xs text-slate-400">
          User search queries that yielded 0 article matches. Use these terms to guide editorial coverage.
        </p>

        {zeroResultSearches.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono py-4">No zero-result searches logged.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {zeroResultSearches.map((se) => (
              <div key={se.id} className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800/80 flex items-center justify-between text-xs font-mono">
                <span className="text-amber-200 font-bold">&quot;{se.query}&quot;</span>
                <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 text-[10px] font-bold border border-rose-800">0 RESULTS</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Searches Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Search Query</th>
                <th className="px-4 py-4 text-center">Result Count</th>
                <th className="px-4 py-4 text-center">Article Clicked</th>
                <th className="px-6 py-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200 font-mono">
              {searchEvents.map((se) => (
                <tr key={se.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    &quot;{se.query}&quot;
                  </td>
                  <td className="px-4 py-4 text-center font-bold">
                    <span className={se.result_count === 0 ? 'text-rose-400' : 'text-emerald-400'}>
                      {se.result_count}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center text-slate-400">
                    {se.clicked_article_id ? 'Yes' : 'No'}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-[11px]">
                    {new Date(se.created_at).toLocaleString()}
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
