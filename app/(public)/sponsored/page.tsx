import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, ArrowRight } from 'lucide-react';
import { getSponsoredArticles } from '@/lib/db/monetizationStore';
import { getPublishedArticles } from '@/lib/db/supabase';

export const metadata: Metadata = {
  title: 'Sponsored Content Archive | Palghar Khabar',
  description: 'Archive of partner content and sponsored news reporting from Palghar Khabar.',
};

export default async function PublicSponsoredArchivePage() {
  const [sponsored, articles] = await Promise.all([
    getSponsoredArticles(),
    getPublishedArticles(),
  ]);

  const sponsoredArticleIds = new Set(sponsored.map((s) => s.article_id));
  const matchingArticles = articles.filter((a) => sponsoredArticleIds.has(a.id));

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans">
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
          <Award className="w-4 h-4" />
          <span>Transparent Commercial Disclosures</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-white">
          Sponsored Content Archive
        </h1>
        <p className="text-sm text-slate-300 font-serif max-w-2xl leading-relaxed">
          Articles published in partnership with commercial sponsors, clearly identified with explicit transparency disclosures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matchingArticles.map((art) => {
          const tag = sponsored.find((s) => s.article_id === art.id);
          return (
            <article key={art.id} className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between hover:border-amber-500/50 transition-colors">
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800">
                  {tag?.sponsorship_label || 'Sponsored Content'}
                </span>
                <h2 className="text-lg font-serif font-bold text-white leading-snug line-clamp-2">
                  <Link href={`/news/${art.slug}`} className="hover:text-amber-400 transition-colors">
                    {art.title}
                  </Link>
                </h2>
                <p className="text-xs text-slate-400 line-clamp-2 font-serif">{art.excerpt}</p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Presented by {tag?.sponsor_name || 'Sponsor'}</span>
                <Link href={`/news/${art.slug}`} className="text-amber-400 hover:underline flex items-center gap-1 font-bold">
                  Read <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
