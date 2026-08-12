'use client';

import React, { useEffect, useState } from 'react';
import { FolderTree, Download } from 'lucide-react';
import { getCategories, getPublishedArticles } from '@/lib/db/supabase';
import { Category, Article } from '@/lib/types';
import { exportToCSV } from '@/lib/utils/csvExporter';

export default function CategoryAnalyticsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [cats, arts] = await Promise.all([getCategories(), getPublishedArticles()]);
        setCategories(cats);
        setArticles(arts);
      } catch (err) {
        console.error('Failed to load category analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const categoryStats = categories.map((cat) => {
    const catArticles = articles.filter(
      (a) => a.category_slug?.toLowerCase() === cat.slug.toLowerCase()
    );
    const totalViews = catArticles.reduce((acc, a) => acc + (a.view_count || 0), 0);
    const avgViews = catArticles.length > 0 ? Math.round(totalViews / catArticles.length) : 0;
    const topArt = catArticles.slice().sort((a, b) => (b.view_count || 0) - (a.view_count || 0))[0];

    return {
      category: cat,
      articleCount: catArticles.length,
      totalViews,
      avgViews,
      topArticleTitle: topArt ? topArt.title : 'N/A',
    };
  });

  const handleExportCSV = () => {
    const rows = categoryStats.map((cs) => [
      cs.category.name,
      cs.articleCount,
      cs.totalViews,
      cs.avgViews,
      cs.topArticleTitle,
    ]);
    exportToCSV('category_analytics', ['Category', 'Published Articles', 'Total Views', 'Avg Views/Article', 'Top Article'], rows);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading category analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Category Performance Analytics</h2>
          </div>
          <p className="text-xs text-slate-400">
            Determine which news sections drive peak readership engagement.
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

      {/* Categories Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Category</th>
                <th className="px-4 py-4 text-center">Published Articles</th>
                <th className="px-4 py-4 text-right">Total Views</th>
                <th className="px-4 py-4 text-right">Avg Views / Article</th>
                <th className="px-6 py-4">Top Article</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {categoryStats.map((cs) => (
                <tr key={cs.category.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white">{cs.category.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono">/category/{cs.category.slug}</div>
                  </td>
                  <td className="px-4 py-4 text-center font-mono font-bold text-sky-400">
                    {cs.articleCount}
                  </td>
                  <td className="px-4 py-4 text-right font-mono font-bold text-emerald-400 text-sm">
                    {cs.totalViews}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-slate-300">
                    {cs.avgViews}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-300 font-serif font-bold line-clamp-1 max-w-xs">
                      {cs.topArticleTitle}
                    </div>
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
