import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Flame, Clock, Layers, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import {
  getPublishedArticles,
  getCategories,
  getPublicTrendingArticles,
} from '@/lib/db/supabase';
import {
  FeaturedNewsCard,
  NewsCard,
  CompactNewsCard,
  TrendingNewsCard,
} from '@/components/NewsCard';
import { Card } from '@/components/ui/Card';

import { getSEOSettings } from '@/lib/db/seoSettings';
import { generateSiteMetadata } from '@/lib/seo/metadata';
import { AdSlot } from '@/components/AdSlot';

export const revalidate = 60; // ISR 60 seconds

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSEOSettings();
  return generateSiteMetadata(undefined, undefined, '/', false, settings);
}

export default async function PublicHomePage() {
  const [publishedArticles, categories, trendingArticles] = await Promise.all([
    getPublishedArticles(),
    getCategories(),
    getPublicTrendingArticles(5),
  ]);

  if (publishedArticles.length === 0) {
    return (
      <div className="py-20 px-4 text-center space-y-4 max-w-lg mx-auto font-sans">
        <div className="w-12 h-12 rounded-2xl bg-brand-950 border border-brand-800 text-brand-400 flex items-center justify-center mx-auto text-xl font-black font-serif">
          PK
        </div>
        <h1 className="text-2xl font-serif font-bold text-white">No Published Stories Available Yet</h1>
        <p className="text-xs text-slate-400 leading-relaxed">
          Palghar Khabar newsroom editorial desk is currently processing and verifying story feeds. Please check back shortly for published reports.
        </p>
      </div>
    );
  }

  // Separate Hero Stories
  const heroFeatured = publishedArticles.find((a) => a.is_featured) || publishedArticles[0];
  const secondaryLeadStories = publishedArticles
    .filter((a) => a.id !== heroFeatured.id)
    .slice(0, 3);

  // Latest Grid
  const heroAndSecondaryIds = new Set([heroFeatured.id, ...secondaryLeadStories.map((s) => s.id)]);
  const latestStories = publishedArticles
    .filter((a) => !heroAndSecondaryIds.has(a.id))
    .slice(0, 6);

  // Active Categories with Content
  const activeCategories = categories.filter((c) => c.is_active);

  return (
    <div className="space-y-12 font-sans">
      {/* SECTION 1: HERO & LEAD STORIES */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brand-400" /> Featured Lead Stories
          </h2>
          <span className="text-[11px] text-slate-500 font-mono">Updated Real-Time</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Hero Card */}
          <div className="lg:col-span-8">
            <FeaturedNewsCard article={heroFeatured} priorityImage />
          </div>

          {/* Secondary Stories Column */}
          <div className="lg:col-span-4 space-y-4 flex flex-col justify-between">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2">
                Developing Coverage
              </h3>
              <div className="divide-y divide-slate-800">
                {secondaryLeadStories.map((story) => (
                  <CompactNewsCard key={story.id} article={story} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOMEPAGE_TOP Ad Placement (Section 16) */}
      <AdSlot slug="HOMEPAGE_TOP" />

      {/* SECTION 2: LATEST NEWS GRID & TRENDING SIDEBAR */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Latest Stories Grid */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-400" /> Latest Reports
            </h2>
            <Link
              href="/latest"
              className="text-xs text-brand-400 hover:text-brand-300 font-bold flex items-center gap-1 transition-transform hover:translate-x-1"
            >
              View All Latest <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {latestStories.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No additional stories available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {latestStories.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>

        {/* Trending Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" /> Trending News
            </h2>
            <Link href="/trending" className="text-xs text-slate-400 hover:text-white font-bold">
              Full List
            </Link>
          </div>

          <div className="space-y-3">
            {trendingArticles.map((article, idx) => (
              <TrendingNewsCard key={article.id} article={article} rank={idx + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* HOMEPAGE_MIDDLE Ad Placement (Section 16) */}
      <AdSlot slug="HOMEPAGE_MIDDLE" />

      {/* SECTION 3: CATEGORY SECTIONS (DOES NOT RENDER EMPTY SECTIONS) */}
      {activeCategories.map((cat) => {
        const catArticles = publishedArticles.filter(
          (a) => a.category_slug?.toLowerCase() === cat.slug.toLowerCase()
        );

        if (catArticles.length === 0) return null;

        const catFeatured = catArticles[0];
        const catList = catArticles.slice(1, 4);

        return (
          <section key={cat.id} className="space-y-6 border-t border-slate-800/80 pt-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-xl font-serif font-bold text-white">{cat.name}</h2>
                {cat.description && <p className="text-xs text-slate-400 mt-0.5">{cat.description}</p>}
              </div>

              <Link
                href={`/category/${cat.slug}`}
                className="text-xs text-brand-400 hover:text-brand-300 font-bold flex items-center gap-1"
              >
                More in {cat.name} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <FeaturedNewsCard article={catFeatured} />
              </div>
              <div className="space-y-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                  More {cat.name} Stories
                </h3>
                <div className="divide-y divide-slate-800">
                  {catList.map((art) => (
                    <CompactNewsCard key={art.id} article={art} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* HOMEPAGE_BOTTOM Ad Placement (Section 16) */}
      <AdSlot slug="HOMEPAGE_BOTTOM" />

      {/* OPTIONAL NEWSLETTER CTA PLACEHOLDER */}
      <section className="p-8 rounded-3xl bg-gradient-to-r from-brand-950 via-slate-900 to-slate-900 border border-brand-800/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl font-serif font-bold text-white">Subscribe to Palghar Khabar Daily Briefing</h3>
          <p className="text-xs text-slate-300 max-w-xl">
            Get factual digital journalism, market insights, and breaking news alerts directly in your inbox.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto max-w-md">
          <input
            type="email"
            placeholder="Enter your email address..."
            disabled
            className="w-full bg-slate-950 border border-slate-800 text-slate-400 text-xs rounded-xl p-3 cursor-not-allowed"
          />
          <button
            disabled
            className="px-4 py-3 rounded-xl bg-brand-600 opacity-60 text-white font-bold text-xs shrink-0 cursor-not-allowed"
          >
            Subscribe
          </button>
        </div>
      </section>
    </div>
  );
}
