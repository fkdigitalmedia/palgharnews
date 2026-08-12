'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Download, ArrowUpDown } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { Article } from '@/lib/types';
import { exportToCSV } from '@/lib/utils/csvExporter';

export default function ArticleAnalyticsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [sortBy, setSortBy] = useState<'most_viewed' | 'fastest_growing' | 'newest' | 'oldest'>('most_viewed');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getPublishedArticles();
        setArticles(data);
      } catch (err) {
        console.error('Failed to load article analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const sortedArticles = [...articles].sort((a, b) => {
    if (sortBy === 'most_viewed') return (b.view_count || 0) - (a.view_count || 0);
    if (sortBy === 'fastest_growing') return (b.trending_score || 0) - (a.trending_score || 0);
    if (sortBy === 'newest') return new Date(b.published_at || b.created_at).getTime() - new Date(a.published_at || a.created_at).getTime();
    if (sortBy === 'oldest') return new Date(a.published_at || a.created_at).getTime() - new Date(b.published_at || b.created_at).getTime();
    return 0;
  });

  const handleExportCSV = () => {
    const rows = sortedArticles.map((art) => [
      art.title,
      art.category_name || 'N/A',
      art.source_name || 'Direct Editorial',
      art.published_at || art.created_at,
      art.view_count || 0,
    ]);
    exportToCSV('article_performance', ['Article Title', 'Category', 'Source', 'Published Date', 'Total Views'], rows);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading article performance data...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-400" />
            <h2 className="text-xl font-serif font-bold text-white">Article Performance Analytics</h2>
          </div>
          <p className="text-xs text-slate-400">
            Telemetry metrics across published articles, readership counts, and growth velocity.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 text-xs font-mono">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-white focus:outline-none cursor-pointer"
            >
              <option value="most_viewed">Most Viewed</option>
              <option value="fastest_growing">Fastest Growing</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-colors flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Articles Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Article</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Source</th>
                <th className="px-4 py-4">Published Date</th>
                <th className="px-4 py-4 text-right">Views</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {sortedArticles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-mono">
                    No articles found.
                  </td>
                </tr>
              ) : (
                sortedArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white max-w-lg line-clamp-1">{art.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono">Slug: {art.slug}</div>
                    </td>
                    <td className="px-4 py-4 font-mono text-emerald-400 font-semibold whitespace-nowrap">
                      {art.category_name || 'N/A'}
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 whitespace-nowrap">
                      {art.source_name || 'Direct Editorial'}
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 whitespace-nowrap">
                      {new Date(art.published_at || art.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-bold text-white text-sm whitespace-nowrap">
                      {art.view_count || 0}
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
