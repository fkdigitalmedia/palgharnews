import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, User, Clock, Flame, ShieldCheck, ArrowRight } from 'lucide-react';
import { Article } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';

interface NewsCardProps {
  article: Article;
  priorityImage?: boolean;
  className?: string;
}

export function FeaturedNewsCard({ article, priorityImage = true }: NewsCardProps) {
  return (
    <article className="group relative rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl hover:border-slate-700 transition-all flex flex-col lg:flex-row">
      {article.featured_image && (
        <div className="lg:w-7/12 relative aspect-[16/9] lg:aspect-auto overflow-hidden bg-slate-950">
          <img
            src={article.featured_image}
            alt={article.image_alt_text || article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent lg:hidden" />
        </div>
      )}

      <div className="p-6 sm:p-8 lg:w-5/12 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="brand">{article.category_name || 'Technology'}</Badge>
            {article.is_breaking && (
              <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 text-[10px] font-extrabold uppercase animate-pulse">
                BREAKING
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-white group-hover:text-brand-300 transition-colors leading-tight">
            <Link href={`/news/${article.slug}`}>
              {article.title}
            </Link>
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 leading-relaxed font-sans">
            {article.excerpt}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-sans">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-500" /> {article.author_name || 'Palghar News Desk'}
            </span>
            <span>•</span>
            <span className="font-mono">
              {new Date(article.published_at || article.created_at).toLocaleDateString()}
            </span>
          </div>

          <Link href={`/news/${article.slug}`} className="text-brand-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 font-bold">
            Read <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function NewsCard({ article }: NewsCardProps) {
  return (
    <article className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between">
      {article.featured_image && (
        <div className="relative aspect-[16/9] overflow-hidden bg-slate-950">
          <img
            src={article.featured_image}
            alt={article.image_alt_text || article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3">
            <Badge variant="brand">{article.category_name || 'News'}</Badge>
          </div>
        </div>
      )}

      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {!article.featured_image && (
            <Badge variant="brand">{article.category_name || 'News'}</Badge>
          )}

          <h3 className="text-base font-serif font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2 leading-snug">
            <Link href={`/news/${article.slug}`}>
              {article.title}
            </Link>
          </h3>

          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>{article.author_name || 'News Desk'}</span>
          <span>{new Date(article.published_at || article.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </article>
  );
}

export function CompactNewsCard({ article }: NewsCardProps) {
  return (
    <article className="group flex items-start gap-3 py-3 border-b border-slate-800/60 last:border-b-0">
      {article.featured_image && (
        <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-950 border border-slate-800">
          <img
            src={article.featured_image}
            alt={article.image_alt_text || article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        </div>
      )}
      <div className="space-y-1 flex-1 min-w-0">
        <span className="text-[10px] uppercase font-bold text-brand-400 tracking-wider">
          {article.category_name || 'General'}
        </span>
        <h4 className="text-xs font-serif font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2 leading-snug">
          <Link href={`/news/${article.slug}`}>
            {article.title}
          </Link>
        </h4>
        <span className="text-[10px] text-slate-500 font-mono block">
          {new Date(article.published_at || article.created_at).toLocaleDateString()}
        </span>
      </div>
    </article>
  );
}

export function HorizontalNewsCard({ article }: NewsCardProps) {
  return (
    <article className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 hover:border-slate-700 transition-all">
      {article.featured_image && (
        <div className="w-full sm:w-48 aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-slate-950">
          <img
            src={article.featured_image}
            alt={article.image_alt_text || article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="brand">{article.category_name || 'News'}</Badge>
          <span className="text-[11px] text-slate-500 font-mono">
            {new Date(article.published_at || article.created_at).toLocaleDateString()}
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-serif font-bold text-white group-hover:text-brand-300 transition-colors leading-snug">
          <Link href={`/news/${article.slug}`}>
            {article.title}
          </Link>
        </h3>

        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-sans">
          {article.excerpt}
        </p>

        <div className="pt-2 flex items-center justify-between text-xs text-slate-400 font-sans">
          <span>By {article.author_name || 'Palghar News Desk'}</span>
          <span className="text-brand-400 text-xs font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            Read Story <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function TrendingNewsCard({ article, rank }: { article: Article; rank: number }) {
  return (
    <article className="group flex items-start gap-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800/60 hover:bg-slate-900 transition-colors">
      <span className="font-serif font-black text-2xl text-brand-400 shrink-0 w-7 text-center">
        {rank < 10 ? `0${rank}` : rank}
      </span>
      <div className="space-y-1 min-w-0 flex-1">
        <span className="text-[10px] uppercase font-bold text-slate-400">
          {article.category_name || 'Trending'}
        </span>
        <h4 className="text-xs font-serif font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2 leading-snug">
          <Link href={`/news/${article.slug}`}>
            {article.title}
          </Link>
        </h4>
        <span className="text-[10px] text-slate-500 font-mono block">
          {new Date(article.published_at || article.created_at).toLocaleDateString()}
        </span>
      </div>
    </article>
  );
}
