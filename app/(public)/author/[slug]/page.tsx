import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { User, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { getPublicAuthorBySlug, getPublicArticlesByAuthor } from '@/lib/db/supabase';
import { NewsCard } from '@/components/NewsCard';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

import { getSEOSettings } from '@/lib/db/seoSettings';
import { generateAuthorMetadata } from '@/lib/seo/metadata';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const [author, settings] = await Promise.all([
    getPublicAuthorBySlug(slug),
    getSEOSettings(),
  ]);

  if (!author) {
    return {
      title: 'Author Not Found | Palghar Khabar',
      description: 'The requested author profile could not be found.',
    };
  }

  return generateAuthorMetadata(author, page, settings);
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const author = await getPublicAuthorBySlug(slug);
  if (!author) {
    notFound();
  }

  const result = await getPublicArticlesByAuthor(slug, page, 12);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: author.name, url: `${siteUrl}/author/${author.slug}` },
  ];

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto">
      <BreadcrumbJsonLd items={breadcrumbs} />

      {/* Author Profile Header */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
        <img
          src={author.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'}
          alt={author.name}
          className="w-24 h-24 rounded-full object-cover border-2 border-slate-700 shrink-0"
        />
        <div className="space-y-2">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-white">{author.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-950 text-brand-300 border border-brand-800 text-[10px] uppercase font-extrabold">
              {author.role}
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">{author.bio || 'Journalist and editorial staff contributor at Palghar Khabar.'}</p>
          <div className="pt-1 flex items-center justify-center md:justify-start gap-1 text-[11px] text-emerald-400 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified Newsroom Author • {result.totalCount} Published Story(ies)
          </div>
        </div>
      </div>

      {/* Author's Published Articles */}
      {result.articles.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="font-bold text-white text-sm">No Published Articles for {author.name}</p>
          <p className="mt-1">Check back shortly as new reports are published.</p>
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
                    href={`/author/${author.slug}?page=${page - 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Link>
                )}
                {page < result.totalPages && (
                  <Link
                    href={`/author/${author.slug}?page=${page + 1}`}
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
