import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Archive, ArrowRight } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';

export const metadata: Metadata = {
  title: 'News Archive Index | Palghar Khabar',
  description: 'Browse historical news articles by year and month from Palghar Khabar.',
};

export default async function ArchiveIndexPage() {
  const articles = await getPublishedArticles();

  // Group articles by Year and Month
  const yearMonthMap = new Map<string, number>();

  articles.forEach((a) => {
    const d = new Date(a.published_at || a.created_at);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const key = `${year}/${month}`;
    yearMonthMap.set(key, (yearMonthMap.get(key) || 0) + 1);
  });

  const archives = Array.from(yearMonthMap.entries()).map(([key, count]) => {
    const [year, month] = key.split('/');
    const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    const monthName = dateObj.toLocaleString('en-US', { month: 'long' });
    return { year, month, key, monthName, count };
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans">
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
          <Archive className="w-4 h-4" />
          <span>Historical Repository</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-white">
          News Archive
        </h1>
        <p className="text-sm text-slate-300 font-serif">
          Browse published news stories and historical reporting archives by date.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {archives.map((arch) => (
          <Link
            key={arch.key}
            href={`/archive/${arch.year}/${arch.month}`}
            className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 flex items-center justify-between hover:border-brand-500/50 transition-colors"
          >
            <div className="space-y-1">
              <span className="text-lg font-serif font-bold text-white block">
                {arch.monthName} {arch.year}
              </span>
              <span className="text-xs font-mono text-emerald-400">
                {arch.count} Articles Published
              </span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
