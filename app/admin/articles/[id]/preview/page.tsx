'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Eye, ExternalLink, Calendar, User, Tag as TagIcon } from 'lucide-react';
import { getArticleById } from '@/lib/db/supabase';
import { Article } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';
import { SourceAttribution } from '@/components/SourceAttribution';

interface Props {
  params: Promise<{ id: string }>;
}

export default function ArticlePreviewPage({ params }: Props) {
  const { id } = use(params);
  const [article, setArticle] = useState<Article | null>(null);

  useEffect(() => {
    if (id) {
      getArticleById(id).then(setArticle);
    }
  }, [id]);

  if (!article) {
    return (
      <div className="p-12 text-center text-slate-400 font-sans text-xs">
        Loading article preview...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto pb-16">
      {/* Meta tags for preview non-indexability */}
      <head>
        <meta name="robots" content="noindex, nofollow" />
      </head>

      {/* Admin Preview Header Warning Bar */}
      <div className="p-4 rounded-2xl bg-amber-950/80 border border-amber-800 text-amber-200 text-xs flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-amber-400" />
          <div>
            <span className="font-bold text-amber-300">PREVIEW MODE — Internal Editorial Rendering</span>
            <p className="text-[11px] text-amber-200/80">
              Not indexed by search engines • Excluded from RSS/Sitemap • No view count impact.
            </p>
          </div>
        </div>

        <Link
          href={`/admin/articles/${article.id}/edit`}
          className="px-3 py-1.5 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-100 font-bold transition-colors"
        >
          Return to Editor
        </Link>
      </div>

      {/* Public Article Layout Rendering */}
      <article className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="brand">{article.category_name || 'Technology'}</Badge>
            <span className="text-xs text-slate-500 font-mono">Status: {article.status}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-white leading-tight">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-base text-slate-300 font-sans leading-relaxed border-l-4 border-brand-500 pl-4 py-1 italic">
              {article.excerpt}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-b border-slate-800 pb-4">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-500" /> {article.author_name || 'Palghar News Desk'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-mono">
              <Calendar className="w-3.5 h-3.5 text-slate-500" /> {new Date(article.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Featured Image */}
        {article.featured_image && (
          <div className="space-y-2">
            <div className="rounded-2xl overflow-hidden max-h-[450px] border border-slate-800">
              <img
                src={article.featured_image}
                alt={article.image_alt_text || article.title}
                className="w-full h-full object-cover"
              />
            </div>
            {article.caption && (
              <p className="text-[11px] text-slate-400 italic text-center">{article.caption}</p>
            )}
          </div>
        )}

        {/* Final Editorial Content */}
        <div
          className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed space-y-4 font-sans"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Source Attribution Component */}
        <div className="pt-6 border-t border-slate-800">
          <SourceAttribution
            attributionText={article.source_attribution || 'Palghar Khabar Reporting'}
            sourceUrl={article.source_url}
          />
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-4">
            <TagIcon className="w-4 h-4 text-slate-500" />
            {article.tags.map((t, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-950 text-slate-400 text-xs font-medium">
                #{t}
              </span>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}
