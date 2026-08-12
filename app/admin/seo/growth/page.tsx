'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, FolderTree, Link2, FileSearch, Lightbulb, CheckCircle2, ArrowRight } from 'lucide-react';
import { getTopics, getOrphanArticles, getInternalLinkSuggestions, getContentOpportunities } from '@/lib/db/growthStore';
import { getPublishedArticles } from '@/lib/db/supabase';
import { Topic, Article, InternalLinkSuggestion, ContentOpportunity } from '@/lib/types';

export default function AdvancedGrowthDashboardPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [orphans, setOrphans] = useState<Article[]>([]);
  const [suggestions, setSuggestions] = useState<InternalLinkSuggestion[]>([]);
  const [opportunities, setOpportunities] = useState<ContentOpportunity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [tops, arts, orps, sugs, opps] = await Promise.all([
          getTopics(),
          getPublishedArticles(),
          getOrphanArticles(),
          getInternalLinkSuggestions(),
          getContentOpportunities(),
        ]);
        setTopics(tops);
        setArticles(arts);
        setOrphans(orps);
        setSuggestions(sugs);
        setOpportunities(opps);
      } catch (err) {
        console.error('Failed to load growth dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading organic growth dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Metric Cards (Section 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Published Articles</span>
          <div className="text-3xl font-bold text-white">{articles.length}</div>
          <span className="text-[11px] text-emerald-400 font-sans">Indexable content pages</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Active Topic Hubs</span>
          <div className="text-3xl font-bold text-amber-400">{topics.length}</div>
          <span className="text-[11px] text-slate-400 font-sans">Topical authority subjects</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Orphan Articles</span>
          <div className="text-3xl font-bold text-rose-400">{orphans.length}</div>
          <span className="text-[11px] text-rose-300 font-sans">Require internal discovery links</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Link Opportunities</span>
          <div className="text-3xl font-bold text-sky-400">{suggestions.length}</div>
          <span className="text-[11px] text-sky-300 font-sans">Internal anchor suggestions</span>
        </div>
      </div>

      {/* Topics & Gap Opportunities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Topics */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-amber-400" />
              <span>Topical Coverage Matrix</span>
            </h3>
            <Link href="/admin/topics" className="text-xs text-amber-400 hover:underline font-mono">
              Manage Topics →
            </Link>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {topics.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                <div>
                  <span className="font-bold text-white block font-sans text-sm">{t.name}</span>
                  <span className="text-[11px] text-slate-400">/{t.slug}</span>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                    {t.article_count || 0} Articles
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content Opportunities */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-emerald-400" />
              <span>Zero-Result Content Gaps</span>
            </h3>
            <Link href="/admin/seo/opportunities" className="text-xs text-emerald-400 hover:underline font-mono">
              View Gaps →
            </Link>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {opportunities.map((opp, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                <div>
                  <span className="font-bold text-white block font-sans text-sm">&quot;{opp.query}&quot;</span>
                  <span className="text-[11px] text-emerald-400 font-sans">{opp.suggested_action}</span>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                    Score {opp.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
