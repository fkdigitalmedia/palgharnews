import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Tag as TagIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPublicTagBySlug, getPublicArticlesByTag } from '@/lib/db/supabase';
import { NewsCard } from '@/components/NewsCard';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

import { getSEOSettings } from '@/lib/db/seoSettings';
import { generateTagMetadata } from '@/lib/seo/metadata';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const [tag, settings] = await Promise.all([
    getPublicTagBySlug(slug),
    getSEOSettings(),
  ]);

  if (!tag) {
    return {
      title: 'Tag Not Found | Palghar Khabar',
      description: 'The requested topic tag could not be found.',
    };
  }

  return generateTagMetadata(tag, page, settings);
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const tag = await getPublicTagBySlug(slug);
  if (!tag) {
    notFound();
  }

  const result = await getPublicArticlesByTag(slug, page, 12);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: `#${tag.name}`, url: `${siteUrl}/tag/${tag.slug}` },
  ];

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto">
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <TagIcon className="w-5 h-5 text-brand-400" />
          <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Topic Tag</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">#{tag.name}</h1>
        <p className="text-xs text-slate-400 font-mono">Found {result.totalCount} published story(ies)</p>
      </div>

      {result.articles.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="font-bold text-white text-sm">No Published Articles for #{tag.name}</p>
          <p className="mt-1">Check back shortly as new reports are published under this topic.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {result.articles.map((art) => (
              <NewsCard key={art.id} article={art} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between text-xs text-slate-400">
              <span>Page {result.page} of {result.totalPages} ({result.totalCount} articles)</span>
              <div className="flex items-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/tag/${tag.slug}?page=${page - 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Link>
                )}
                {page < result.totalPages && (
                  <Link
                    href={`/tag/${tag.slug}?page=${page + 1}`}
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
