import React from 'react';
import { Metadata } from 'next';
import { notFound, redirect, RedirectType } from 'next/navigation';
import Link from 'next/link';
import { Calendar, User, ArrowLeft, ShieldCheck, Tag as TagIcon } from 'lucide-react';
import {
  getPublicArticleBySlug,
  getPublishedArticles,
  getPublicTrendingArticles,
} from '@/lib/db/supabase';
import { Badge } from '@/components/ui/Badge';
import { SourceAttribution } from '@/components/SourceAttribution';
import { SocialShareButtons } from '@/components/SocialShareButtons';
import { ArticleJsonLd, BreadcrumbJsonLd } from '@/components/JsonLd';
import { NewsCard, CompactNewsCard } from '@/components/NewsCard';
import { AdSlot } from '@/components/AdSlot';

import { getSEOSettings } from '@/lib/db/seoSettings';
import { generateArticleMetadata } from '@/lib/seo/metadata';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [res, settings] = await Promise.all([
    getPublicArticleBySlug(slug),
    getSEOSettings(),
  ]);

  if (!res.article) {
    return {
      title: 'Article Not Found | Palghar Khabar',
      description: 'The requested article could not be found.',
    };
  }

  return generateArticleMetadata(res.article, settings);
}

export default async function PublicArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const res = await getPublicArticleBySlug(slug);

  // Check 301 Redirect for changed published slugs
  if (res.redirectUrl) {
    redirect(res.redirectUrl, RedirectType.replace);
  }

  if (!res.article) {
    notFound();
  }

  const article = res.article;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';
  const currentUrl = `${siteUrl}/news/${article.slug}`;

  // Related & Trending Stories
  const [allPublished, trendingStories] = await Promise.all([
    getPublishedArticles(),
    getPublicTrendingArticles(5),
  ]);

  const relatedStories = allPublished
    .filter(
      (a) =>
        a.id !== article.id &&
        (a.category_id === article.category_id || a.category_slug === article.category_slug)
    )
    .slice(0, 3);

  const breadcrumbs = [
    { name: 'Home', url: siteUrl },
    { name: article.category_name || 'News', url: `${siteUrl}/category/${article.category_slug || 'news'}` },
    { name: article.title, url: currentUrl },
  ];

  return (
    <div className="space-y-10 font-sans max-w-7xl mx-auto">
      {/* Structured Data */}
      <ArticleJsonLd article={article} siteUrl={siteUrl} />
      <BreadcrumbJsonLd items={breadcrumbs} />

      {/* Breadcrumb Bar */}
      <div className="flex items-center gap-2 text-xs text-slate-400 font-mono border-b border-slate-800 pb-3">
        <Link href="/" className="hover:text-white">Home</Link>
        <span>/</span>
        <Link href={`/category/${article.category_slug || 'news'}`} className="hover:text-brand-400">
          {article.category_name || 'News'}
        </Link>
        <span>/</span>
        <span className="text-slate-200 truncate max-w-xs">{article.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Article Body Column */}
        <article className="lg:col-span-8 space-y-8">
          {/* Article Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="brand">{article.category_name || 'News'}</Badge>
              {article.is_breaking && (
                <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 text-[10px] font-extrabold uppercase animate-pulse">
                  BREAKING NEWS
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-extrabold text-white leading-tight">
              {article.title}
            </h1>

            {article.excerpt && (
              <p className="text-base sm:text-lg text-slate-300 font-sans leading-relaxed border-l-4 border-brand-500 pl-4 py-1 italic">
                {article.excerpt}
              </p>
            )}

            {/* Author & Timestamp Metadata Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white shrink-0 border border-slate-700">
                  {article.author_name ? article.author_name.charAt(0) : 'P'}
                </div>
                <div>
                  {article.author_name ? (
                    <Link
                      href={`/author/${article.author_name.toLowerCase().replace(/\s+/g, '-')}`}
                      className="font-bold text-white hover:text-brand-400 text-sm block"
                    >
                      {article.author_name}
                    </Link>
                  ) : (
                    <span className="font-bold text-white text-sm block">Palghar News Desk</span>
                  )}
                  <span className="text-[11px] text-slate-400 font-mono">
                    Published: {new Date(article.published_at || article.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Social Sharing Component */}
              <SocialShareButtons title={article.title} url={currentUrl} />
            </div>
          </div>

          {/* Featured Image & Caption */}
          {article.featured_image && (
            <div className="space-y-2">
              <div className="rounded-3xl overflow-hidden border border-slate-800 shadow-2xl max-h-[500px]">
                <img
                  src={article.featured_image}
                  alt={article.image_alt_text || article.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {article.caption && (
                <p className="text-xs text-slate-400 italic text-center font-sans">{article.caption}</p>
              )}
            </div>
          )}

          {/* ARTICLE_TOP Ad Placement (Section 15) */}
          <AdSlot slug="ARTICLE_TOP" articleAdsEnabled={article.ads_enabled} />

          {/* Article Editorial Typography Body */}
          <div
            className="prose prose-invert max-w-none text-slate-200 text-base leading-relaxed space-y-6 font-sans font-normal"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* ARTICLE_MIDDLE Ad Placement (Section 15) */}
          <AdSlot slug="ARTICLE_MIDDLE" articleAdsEnabled={article.ads_enabled} />

          {/* Source Attribution Component */}
          <SourceAttribution
            attributionText={article.source_attribution || 'Palghar Khabar Independent Reporting'}
            sourceUrl={article.source_url}
          />

          {/* Tags List */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap pt-4 border-t border-slate-800">
              <TagIcon className="w-4 h-4 text-slate-400" />
              {article.tags.map((t, idx) => (
                <Link
                  key={idx}
                  href={`/tag/${t.toLowerCase().replace(/\s+/g, '-')}`}
                  className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand-400 text-xs font-semibold transition-colors"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {/* ARTICLE_BOTTOM Ad Placement (Section 15) */}
          <AdSlot slug="ARTICLE_BOTTOM" articleAdsEnabled={article.ads_enabled} />

          {/* Related Articles Grid */}
          {relatedStories.length > 0 && (
            <div className="space-y-4 pt-8 border-t border-slate-800">
              <h3 className="text-lg font-serif font-bold text-white">Related Stories</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedStories.map((rel) => (
                  <NewsCard key={rel.id} article={rel} />
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Sidebar Column */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-slate-800 pb-2">
              Trending Stories
            </h3>
            <div className="divide-y divide-slate-800">
              {trendingStories.map((tr) => (
                <CompactNewsCard key={tr.id} article={tr} />
              ))}
            </div>
          </div>

          {/* SIDEBAR Ad Placement (Section 19) */}
          <AdSlot slug="SIDEBAR" articleAdsEnabled={article.ads_enabled} />
        </aside>
      </div>
    </div>
  );
}
