import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { getCategories, getPublicArticlesByCategory } from '@/lib/db/supabase';
import { FeaturedNewsCard, NewsCard } from '@/components/NewsCard';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

import { getSEOSettings } from '@/lib/db/seoSettings';
import { generateCategoryMetadata } from '@/lib/seo/metadata';

import { AdSlot } from '@/components/AdSlot';
import { InFeedAdCard } from '@/components/InFeedAdCard';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const [categories, settings] = await Promise.all([
    getCategories(),
    getSEOSettings(),
  ]);

  const cat = categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());

  if (!cat) {
    return {
      title: 'Category Not Found | Palghar Khabar',
      description: 'The requested news category could not be found.',
    };
  }

  return generateCategoryMetadata(cat, page, settings);
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = parseInt(pageStr || '1', 10) || 1;

  const categories = await getCategories();
  const category = categories.find((c) => c.slug.toLowerCase() === slug.toLowerCase());

  if (!category) {
    notFound();
  }

  const result = await getPublicArticlesByCategory(slug, page, 12);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: category.name, url: `${siteUrl}/category/${category.slug}` },
  ];

  const featuredStory = result.articles[0];
  const gridStories = result.articles.slice(1);

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto">
      <BreadcrumbJsonLd items={breadcrumbs} />

      {/* Category Header */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-brand-400" />
          <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">News Category</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">{category.name}</h1>
        {category.description && (
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">{category.description}</p>
        )}
      </div>

      {/* CATEGORY_TOP Ad Placement (Section 17) */}
      <AdSlot slug="CATEGORY_TOP" />

      {result.articles.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="font-bold text-white text-sm">No Published Articles in {category.name}</p>
          <p className="mt-1">Check back shortly as our editors publish new coverage in this section.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Hero Story for Category if page 1 */}
          {page === 1 && featuredStory && (
            <FeaturedNewsCard article={featuredStory} />
          )}

          {/* Grid Stories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(page === 1 ? gridStories : result.articles).map((art, idx) => (
              <React.Fragment key={art.id}>
                {idx === 3 && <InFeedAdCard />}
                <NewsCard article={art} />
              </React.Fragment>
            ))}
          </div>

          {/* CATEGORY_MIDDLE Ad Placement (Section 17) */}
          <AdSlot slug="CATEGORY_MIDDLE" />

          {/* Server-Side Pagination */}
          {result.totalPages > 1 && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between text-xs text-slate-400">
              <span>Page {result.page} of {result.totalPages} ({result.totalCount} articles)</span>
              <div className="flex items-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/category/${category.slug}?page=${page - 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Link>
                )}
                {page < result.totalPages && (
                  <Link
                    href={`/category/${category.slug}?page=${page + 1}`}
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
