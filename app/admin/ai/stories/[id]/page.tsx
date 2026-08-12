'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Layers, ArrowLeft, CheckCircle2, AlertTriangle, Sparkles, FileText, Plus } from 'lucide-react';
import {
  getStoryClusterById,
  getClusterArticles,
  getStoryFacts,
  generateHeadlineSuggestions,
  updateFactStatus,
} from '@/lib/db/aiNewsroomStore';
import { StoryCluster, StoryClusterArticle, StoryFact } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function StoryClusterInspectorPage() {
  const params = useParams();
  const id = params.id as string;

  const [cluster, setCluster] = useState<StoryCluster | null>(null);
  const [articles, setArticles] = useState<StoryClusterArticle[]>([]);
  const [facts, setFacts] = useState<StoryFact[]>([]);
  const [headlines, setHeadlines] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMsg, setActionMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [cData, caData, fData, hData] = await Promise.all([
          getStoryClusterById(id),
          getClusterArticles(id),
          getStoryFacts(id),
          generateHeadlineSuggestions(id),
        ]);
        setCluster(cData);
        setArticles(caData);
        setFacts(fData);
        setHeadlines(hData);
      } catch (err) {
        console.error('Failed to load cluster details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleVerifyFact = async (factId: string) => {
    const updated = await updateFactStatus(factId, 'SUPPORTED');
    if (updated) {
      setFacts((prev) => prev.map((f) => (f.id === factId ? updated : f)));
      setActionMsg(`Fact evidence verified by editor.`);
      setTimeout(() => setActionMsg(''), 4000);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading cluster inspector...
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="p-8 text-center text-rose-400 font-mono text-xs">
        Story cluster not found.
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 font-mono text-xs">
        <Link href="/admin/ai/stories" className="inline-flex items-center gap-1.5 text-brand-400 font-bold hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Clusters List
        </Link>
        <span className="text-slate-400">Cluster ID: {cluster.id}</span>
      </div>

      {/* Cluster Header */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
          <Layers className="w-4 h-4" />
          <span>Story Cluster Inspector</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white leading-tight">
          {cluster.title}
        </h1>
        <p className="text-sm text-slate-300 font-serif leading-relaxed">
          {cluster.summary}
        </p>
      </div>

      {actionMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Grid: Linked Sources & Extracted Facts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
        {/* Linked Articles & Sources */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-400" />
            <span>Linked Articles & Attribution</span>
          </h3>

          <div className="space-y-3">
            {articles.map((ca) => (
              <div key={ca.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white font-sans text-sm">{ca.article_title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-brand-950 text-brand-300 border border-brand-800">
                    {ca.relationship}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Source: {ca.article_source}</span>
                  <span className="text-emerald-400 font-bold">Confidence {Math.round(ca.confidence * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Extracted Facts & Evidence */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Extracted Multi-Source Facts</span>
          </h3>

          <div className="space-y-3">
            {facts.map((f) => (
              <div key={f.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <p className="text-slate-200 font-serif text-xs leading-relaxed">&quot;{f.fact_text}&quot;</p>
                <div className="flex items-center justify-between text-[10px]">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold border ${
                    f.status === 'SUPPORTED'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border-amber-800'
                  }`}>
                    {f.status}
                  </span>
                  {f.status !== 'SUPPORTED' && (
                    <button
                      onClick={() => handleVerifyFact(f.id)}
                      className="px-2.5 py-1 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold"
                    >
                      Verify Fact
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Headline Intelligence Options (Section 32) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span>AI Headline Intelligence (Evidence-Backed Options)</span>
        </h3>

        <div className="space-y-2 font-mono text-xs">
          {headlines.map((hl, idx) => (
            <div key={idx} className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-slate-200">
              <span>{idx + 1}. &quot;{hl}&quot;</span>
              <button
                onClick={() => {
                  setActionMsg(`Headline selected: "${hl}"`);
                  setTimeout(() => setActionMsg(''), 4000);
                }}
                className="px-3 py-1 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px]"
              >
                Use Headline
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
