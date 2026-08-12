'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layers, AlertTriangle, CheckCircle2, Flame, Bot, ArrowRight, ShieldCheck } from 'lucide-react';
import { getStoryClusters, getContradictions } from '@/lib/db/aiNewsroomStore';
import { StoryCluster, ArticleContradiction } from '@/lib/types';

export default function AINewsroomDashboardPage() {
  const [clusters, setClusters] = useState<StoryCluster[]>([]);
  const [contradictions, setContradictions] = useState<ArticleContradiction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [cData, conData] = await Promise.all([
          getStoryClusters(),
          getContradictions(),
        ]);
        setClusters(cData);
        setContradictions(conData);
      } catch (err) {
        console.error('Failed to load AI newsroom dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading AI newsroom intelligence dashboard...
      </div>
    );
  }

  const breakingCount = clusters.filter((c) => c.is_breaking).length;

  return (
    <div className="space-y-8 font-sans">
      {/* Metric Cards (Section 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Active Story Clusters</span>
          <div className="text-3xl font-bold text-white">{clusters.length}</div>
          <span className="text-[11px] text-brand-400 font-sans">Cross-source news clusters</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Breaking Candidates</span>
          <div className="text-3xl font-bold text-amber-400">{breakingCount}</div>
          <span className="text-[11px] text-amber-300 font-sans">High velocity event signals</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Contradiction Queue</span>
          <div className="text-3xl font-bold text-rose-400">{contradictions.length}</div>
          <span className="text-[11px] text-rose-300 font-sans">Conflicting source claims</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Fact Extraction Status</span>
          <div className="text-3xl font-bold text-emerald-400">92%</div>
          <span className="text-[11px] text-emerald-300 font-sans">Source evidence verified</span>
        </div>
      </div>

      {/* Story Clusters & Contradictions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Story Clusters */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-400" />
              <span>Active Story Clusters</span>
            </h3>
            <Link href="/admin/ai/stories" className="text-xs text-brand-400 hover:underline font-mono">
              View All →
            </Link>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {clusters.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white font-sans text-sm">{c.title}</span>
                  {c.is_breaking && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
                      <Flame className="w-3 h-3 text-amber-400" /> BREAKING
                    </span>
                  )}
                </div>
                <p className="text-slate-400 font-serif text-xs line-clamp-2">{c.summary}</p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{c.articles_count} Sources Linked</span>
                  <Link href={`/admin/ai/stories/${c.id}`} className="text-brand-400 font-bold hover:underline">
                    Inspect Cluster →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contradiction Queue */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
              <span>Conflicting Source Claims</span>
            </h3>
            <Link href="/admin/ai/contradictions" className="text-xs text-rose-400 hover:underline font-mono">
              Review Queue →
            </Link>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {contradictions.map((con) => (
              <div key={con.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="space-y-1 text-slate-300 font-serif text-xs">
                  <div className="text-rose-300 font-bold">Claim A: {con.claim_a}</div>
                  <div className="text-amber-300 font-bold">Claim B: {con.claim_b}</div>
                </div>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">{con.notes}</span>
                  <span className="px-2 py-0.5 rounded-full font-bold bg-rose-950 text-rose-300 border border-rose-800">
                    {con.status}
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
