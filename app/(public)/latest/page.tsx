import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPublicLatestArticles } from '@/lib/db/supabase';
import { HorizontalNewsCard } from '@/components/NewsCard';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  return {
    title: 'Latest News & Breaking Live Stream | Palghar Khabar',
    description: 'Chronological feed of latest published news, analysis, and breaking reports.',
    alternates: {
      canonical: `${siteUrl}/latest`,
    },
  };
}

export default async function LatestNewsPage({ searchParams }: Props) {
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const result = await getPublicLatestArticles(page, 12);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: 'Latest News', url: `${siteUrl}/latest` },
  ];

  return (
    <div className="space-y-8 font-sans max-w-5xl mx-auto">
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-brand-400" />
          <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Real-Time Newsroom Feed</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">Latest Published News</h1>
        <p className="text-xs text-slate-400 font-mono">Sorted chronologically (Newest First) • {result.totalCount} total story(ies)</p>
      </div>

      {result.articles.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="font-bold text-white text-sm">No Published Articles Available</p>
          <p className="mt-1">Check back shortly for new updates.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-4">
            {result.articles.map((art) => (
              <HorizontalNewsCard key={art.id} article={art} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between text-xs text-slate-400 pt-6">
              <span>Page {result.page} of {result.totalPages} ({result.totalCount} articles)</span>
              <div className="flex items-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/latest?page=${page - 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Link>
                )}
                {page < result.totalPages && (
                  <Link
                    href={`/latest?page=${page + 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
