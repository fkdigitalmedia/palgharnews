import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { FolderTree, Clock, ArrowRight, Flame } from 'lucide-react';
import { getTopicBySlug, MINIMUM_TOPIC_ARTICLE_THRESHOLD, getTopics } from '@/lib/db/growthStore';
import { getPublishedArticles } from '@/lib/db/supabase';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);

  if (!topic) return { title: 'Topic Not Found' };

  const count = topic.article_count || 0;
  const isIndexable = count >= MINIMUM_TOPIC_ARTICLE_THRESHOLD;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  return {
    title: topic.seo_title || `${topic.name} News & Updates | Palghar Khabar`,
    description: topic.seo_description || topic.description,
    robots: {
      index: isIndexable, // Section 6: Noindex if under article threshold!
      follow: true,
    },
    alternates: {
      canonical: `${baseUrl}/topic/${topic.slug}`,
    },
  };
}

export default async function TopicHubPage({ params }: Props) {
  const { slug } = await params;
  const [topic, allArticles, allTopics] = await Promise.all([
    getTopicBySlug(slug),
    getPublishedArticles(),
    getTopics(),
  ]);

  if (!topic) notFound();

  const otherTopics = allTopics.filter((t) => t.id !== topic.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto space-y-10 font-sans">
      {/* Topic Header Hero */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
          <FolderTree className="w-4 h-4" />
          <span>Topical News Hub</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-black text-white">
          {topic.name}
        </h1>

        {topic.description && (
          <p className="text-base text-slate-300 max-w-3xl font-serif leading-relaxed">
            {topic.description}
          </p>
        )}
      </div>

      {/* Articles Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Clock className="w-5 h-5 text-brand-400" />
          <span>Latest Articles in {topic.name}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allArticles.map((art) => (
            <article key={art.id} className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between hover:border-brand-500/50 transition-colors">
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brand-950 text-brand-300 border border-brand-800">
                  {art.category_name}
                </span>
                <h3 className="text-lg font-serif font-bold text-white leading-snug line-clamp-2">
                  <Link href={`/news/${art.slug}`} className="hover:text-brand-400 transition-colors">
                    {art.title}
                  </Link>
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 font-serif">{art.excerpt}</p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>{art.author_name}</span>
                <Link href={`/news/${art.slug}`} className="text-brand-400 hover:underline flex items-center gap-1 font-bold">
                  Read <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Related Topics Bar */}
      {otherTopics.length > 0 && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-serif font-bold text-slate-300 uppercase tracking-wider">Related Topic Hubs</h3>
          <div className="flex flex-wrap gap-2">
            {otherTopics.map((t) => (
              <Link
                key={t.id}
                href={`/topic/${t.slug}`}
                className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 font-mono font-semibold transition-colors flex items-center gap-1.5"
              >
                <FolderTree className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
