import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Eye } from 'lucide-react';
import { Article } from '@/lib/types';

interface ArticleCardProps {
  article: Article;
  variant?: 'featured' | 'standard' | 'horizontal' | 'compact';
}

export function ArticleCard({ article, variant = 'standard' }: ArticleCardProps) {
  const publishedDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  if (variant === 'featured') {
    return (
      <div className="relative group rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-end min-h-[380px] sm:min-h-[460px] p-6 sm:p-8">
        {/* Background Image */}
        {article.featured_image && (
          <Image
            src={article.featured_image}
            alt={article.image_alt_text || article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-65 group-hover:opacity-75"
            sizes="(max-width: 1200px) 100vw, 800px"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <span className="bg-brand-600 text-white text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded">
              {article.category_name || 'Featured'}
            </span>
            {article.is_breaking && (
              <span className="bg-red-600 text-white text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded animate-pulse">
                Breaking
              </span>
            )}
          </div>

          <Link href={`/news/${article.slug}`}>
            <h2 className="text-xl sm:text-3xl font-black text-white font-serif tracking-tight leading-tight group-hover:text-brand-300 transition-colors">
              {article.title}
            </h2>
          </Link>

          <p className="text-slate-300 text-xs sm:text-sm line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>

          <div className="flex items-center gap-4 text-xs text-slate-400 font-medium pt-2 border-t border-slate-800/80">
            <span>By {article.author_name || 'News Desk'}</span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> {publishedDate}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className="group flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all">
        {article.featured_image && (
          <div className="relative w-full sm:w-48 h-36 shrink-0 rounded-lg overflow-hidden bg-slate-950">
            <Image
              src={article.featured_image}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, 200px"
            />
          </div>
        )}
        <div className="flex-1 flex flex-col justify-between space-y-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400">
              {article.category_name}
            </span>
            <Link href={`/news/${article.slug}`}>
              <h3 className="text-base font-bold text-white font-serif group-hover:text-brand-300 transition-colors leading-snug mt-1">
                {article.title}
              </h3>
            </Link>
            <p className="text-xs text-slate-400 line-clamp-2 mt-1">
              {article.excerpt}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium pt-1">
            <span>{article.author_name}</span>
            <span>&bull;</span>
            <span>{publishedDate}</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="group py-3 border-b border-slate-800/60 last:border-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400">
          {article.category_name}
        </span>
        <Link href={`/news/${article.slug}`}>
          <h4 className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-brand-300 transition-colors leading-snug mt-0.5">
            {article.title}
          </h4>
        </Link>
        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
          <span>{publishedDate}</span>
          {(article.view_count || 0) > 0 && (
            <>
              <span>&bull;</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3 text-slate-400" /> {article.view_count}
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  // Standard vertical grid card
  return (
    <div className="group rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex flex-col hover:border-slate-700 transition-all shadow-md">
      {article.featured_image && (
        <div className="relative w-full h-44 bg-slate-950 overflow-hidden">
          <Image
            src={article.featured_image}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 400px"
          />
          <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur text-brand-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-slate-800">
            {article.category_name}
          </div>
        </div>
      )}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <Link href={`/news/${article.slug}`}>
            <h3 className="text-base font-bold text-white font-serif group-hover:text-brand-300 transition-colors leading-tight">
              {article.title}
            </h3>
          </Link>
          <p className="text-xs text-slate-400 line-clamp-2 mt-2 leading-relaxed">
            {article.excerpt}
          </p>
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
          <span>{publishedDate}</span>
          <span className="text-brand-400 hover:underline">Read Story &rarr;</span>
        </div>
      </div>
    </div>
  );
}
