import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Archive, ArrowRight } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { MINIMUM_ARCHIVE_ARTICLE_THRESHOLD } from '@/lib/db/growthStore';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ year: string; month: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year, month } = await params;
  const articles = await getPublishedArticles();

  const matchingArticles = articles.filter((a) => {
    const d = new Date(a.published_at || a.created_at);
    return (
      d.getFullYear() === parseInt(year, 10) &&
      String(d.getMonth() + 1).padStart(2, '0') === month
    );
  });

  const count = matchingArticles.length;
  const isIndexable = count >= MINIMUM_ARCHIVE_ARTICLE_THRESHOLD; // Section 9: noindex if under 10 articles

  const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
  const monthName = dateObj.toLocaleString('en-US', { month: 'long' });

  return {
    title: `Palghar News Archive — ${monthName} ${year} | Palghar Khabar`,
    description: `News coverage and reporting from ${monthName} ${year}.`,
    robots: {
      index: isIndexable,
      follow: true,
    },
  };
}

export default async function MonthlyArchivePage({ params }: Props) {
  const { year, month } = await params;
  const articles = await getPublishedArticles();

  const matchingArticles = articles.filter((a) => {
    const d = new Date(a.published_at || a.created_at);
    return (
      d.getFullYear() === parseInt(year, 10) &&
      String(d.getMonth() + 1).padStart(2, '0') === month
    );
  });

  const dateObj = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
  const monthName = dateObj.toLocaleString('en-US', { month: 'long' });

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <Link href="/archive" className="inline-flex items-center gap-1.5 text-xs text-brand-400 font-bold hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Archive Index
        </Link>
        <span className="text-xs font-mono text-slate-400">{matchingArticles.length} Articles</span>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
          <Archive className="w-4 h-4" />
          <span>Monthly Archive</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-white">
          News Coverage: {monthName} {year}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matchingArticles.map((art) => (
          <article key={art.id} className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between hover:border-brand-500/50 transition-colors">
            <div className="space-y-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brand-950 text-brand-300 border border-brand-800">
                {art.category_name}
              </span>
              <h2 className="text-lg font-serif font-bold text-white leading-snug line-clamp-2">
                <Link href={`/news/${art.slug}`} className="hover:text-brand-400 transition-colors">
                  {art.title}
                </Link>
              </h2>
              <p className="text-xs text-slate-400 line-clamp-2 font-serif">{art.excerpt}</p>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span>{new Date(art.published_at || '').toLocaleDateString()}</span>
              <Link href={`/news/${art.slug}`} className="text-brand-400 hover:underline flex items-center gap-1 font-bold">
                Read <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
