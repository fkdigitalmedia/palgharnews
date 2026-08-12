import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Flame, ArrowLeft } from 'lucide-react';
import { getTrendingArticles } from '@/lib/db/analyticsStore';
import { TrendingNewsCard } from '@/components/NewsCard';
import { getSEOSettings } from '@/lib/db/seoSettings';

export const revalidate = 60; // ISR 60 seconds

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSEOSettings();
  return {
    title: `Trending News & Breaking Reports | ${seo.site_title}`,
    description: 'Most read and rapidly growing news reports across Palghar and Maharashtra.',
  };
}

export default async function TrendingPage() {
  const trendingArticles = await getTrendingArticles(10);

  return (
    <div className="space-y-8 max-w-4xl mx-auto font-sans">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-amber-400" />
          <h1 className="text-3xl font-serif font-extrabold text-white">Trending News Reports</h1>
        </div>

        <p className="text-xs text-slate-300">
          Most active and rapidly read news coverage, computed in real-time by velocity and readership metrics.
        </p>
      </div>

      {/* Trending List */}
      <div className="space-y-4">
        {trendingArticles.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-3xl font-mono">
            No trending articles available.
          </div>
        ) : (
          trendingArticles.map((article, idx) => (
            <TrendingNewsCard key={article.id} article={article} rank={idx + 1} />
          ))
        )}
      </div>
    </div>
  );
}
