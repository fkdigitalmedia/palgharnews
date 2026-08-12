import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Clock, Layers, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { getStoryBySlug } from '@/lib/db/growthStore';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getStoryBySlug(slug);

  if (!result) return { title: 'Story Not Found' };

  return {
    title: `${result.story.title} — Tracked Story Timeline | Palghar Khabar`,
    description: result.story.summary,
  };
}

export default async function TrackedStoryPage({ params }: Props) {
  const { slug } = await params;
  const result = await getStoryBySlug(slug);

  if (!result) notFound();

  const { story, updates } = result;

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-brand-400 font-bold hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Newsroom
        </Link>
        <span className="text-xs font-mono text-amber-400 font-bold uppercase">Ongoing Story Cluster</span>
      </div>

      {/* Story Summary Box */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
          <Layers className="w-4 h-4" />
          <span>Live Story Cluster & Timeline</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-black text-white">
          {story.title}
        </h1>

        <p className="text-base text-slate-300 font-serif leading-relaxed">
          {story.summary}
        </p>
      </div>

      {/* Story Timeline */}
      <div className="space-y-6">
        <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Clock className="w-5 h-5 text-amber-400" />
          <span>Chronological Event Timeline</span>
        </h2>

        <div className="relative pl-6 border-l-2 border-slate-800 space-y-8">
          {updates.map((upd) => (
            <div key={upd.id} className="relative space-y-2">
              <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-amber-500 border-4 border-slate-950" />
              <div className="text-xs font-mono text-emerald-400 font-bold">
                {new Date(upd.published_at).toLocaleString()}
              </div>
              <h3 className="text-lg font-serif font-bold text-white">{upd.update_title}</h3>
              <p className="text-xs text-slate-300 font-serif leading-relaxed">{upd.update_summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
