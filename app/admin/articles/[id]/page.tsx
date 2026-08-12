'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Bot, ShieldCheck, Sparkles, CheckCircle2, AlertTriangle, RefreshCw, Eye, Edit } from 'lucide-react';
import { getArticleById, saveArticle } from '@/lib/db/supabase';
import { Article } from '@/lib/types';
import { ExtractedFacts } from '@/lib/ai/factExtractor';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface Props {
  params: Promise<{ id: string }>;
}

export default function ArticleInspectorPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [article, setArticle] = useState<Article | null>(null);
  const [activeTab, setActiveTab] = useState<'SOURCE' | 'FACTS' | 'AI_DRAFT'>('AI_DRAFT');
  const [processing, setProcessing] = useState(false);
  const [writingMode, setWritingMode] = useState<'BREAKING' | 'SHORT' | 'STANDARD' | 'DETAILED'>('STANDARD');

  // AI Generated Draft State
  const [extractedFacts, setExtractedFacts] = useState<ExtractedFacts | null>(null);
  const [headlineOptions, setHeadlineOptions] = useState<string[]>([]);
  const [selectedHeadline, setSelectedHeadline] = useState<string>('');

  useEffect(() => {
    getArticleById(id).then((art) => {
      setArticle(art);
      if (art) {
        setSelectedHeadline(art.title);
      }
    });
  }, [id]);

  const handleGenerateAIDraft = async () => {
    if (!article) return;
    setProcessing(true);
    try {
      const res = await fetch('/api/ai/process-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ article_id: article.id, writing_mode: writingMode }),
      });
      const json = await res.json();
      if (json.success) {
        setExtractedFacts(json.facts);
        setHeadlineOptions(json.alternativeHeadlines || []);
        setSelectedHeadline(json.headline);
        
        // Refresh local article state with PENDING_REVIEW
        const reloaded = await getArticleById(article.id);
        if (reloaded) setArticle(reloaded);

        alert(`AI Editorial Draft successfully generated!\nArticle status updated to PENDING_REVIEW.`);
      } else {
        alert(`AI Processing Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`AI error: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  if (!article) return <div className="p-8 text-xs text-slate-400">Loading article inspector...</div>;

  return (
    <div className="space-y-6 font-sans max-w-5xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Articles
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs">
            <span className="text-slate-400 px-2 font-semibold">Mode:</span>
            {(['BREAKING', 'SHORT', 'STANDARD', 'DETAILED'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setWritingMode(m)}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold transition-all ${
                  writingMode === m ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <Button variant="primary" size="sm" onClick={handleGenerateAIDraft} isLoading={processing}>
            <Sparkles className="w-4 h-4 mr-1.5" /> Generate AI Draft
          </Button>
        </div>
      </div>

      {/* Article Status & Header Card */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant={article.status === 'PENDING_REVIEW' ? 'warning' : 'neutral'}>
                STATUS: {article.status}
              </Badge>
              <Badge variant={article.duplicate_status === 'UNIQUE' ? 'success' : 'warning'}>
                DUP: {article.duplicate_status}
              </Badge>
            </div>
            <h1 className="text-xl font-bold font-serif text-white mt-2">{selectedHeadline || article.title}</h1>
          </div>

          <a
            href={article.source_url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-brand-400 hover:underline flex items-center gap-1 font-semibold shrink-0"
          >
            <span>External Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pt-2 text-xs">
          <button
            onClick={() => setActiveTab('AI_DRAFT')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'AI_DRAFT' ? 'border-brand-500 text-brand-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" /> AI Draft & Editorial Final
          </button>

          <button
            onClick={() => setActiveTab('FACTS')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'FACTS' ? 'border-brand-500 text-brand-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Extracted Facts & Safety
          </button>

          <button
            onClick={() => setActiveTab('SOURCE')}
            className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'SOURCE' ? 'border-brand-500 text-brand-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4" /> Raw Original Source
          </button>
        </div>
      </Card>

      {/* Tab 1: AI Draft & Editorial Final */}
      {activeTab === 'AI_DRAFT' && (
        <div className="space-y-6">
          {headlineOptions.length > 0 && (
            <Card className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Headline Alternatives (Select One)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {headlineOptions.map((h, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedHeadline(h)}
                    className={`p-3 rounded-xl border text-left transition-all font-serif ${
                      selectedHeadline === h
                        ? 'bg-brand-950 border-brand-500 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[10px] text-brand-400 uppercase font-mono block mb-0.5">Option #{i + 1}</span>
                    {h}
                  </button>
                ))}
              </div>
            </Card>
          )}

          <Card className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Generated Executive Summary</h3>
            <p className="text-xs text-slate-200 bg-slate-950 p-4 rounded-xl border border-slate-800 leading-relaxed font-sans">
              {article.excerpt}
            </p>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Article Body Draft</h3>
            <div
              className="text-xs text-slate-200 bg-slate-950 p-4 rounded-xl border border-slate-800 leading-relaxed space-y-3 prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </Card>
        </div>
      )}

      {/* Tab 2: Extracted Facts & Safety */}
      {activeTab === 'FACTS' && (
        <div className="space-y-6">
          {extractedFacts?.uncertainties && extractedFacts.uncertainties.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-950/80 border border-amber-800 text-amber-300 text-xs space-y-1 shadow">
              <div className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Safety Warning: Source Uncertainties Flagged
              </div>
              <ul className="list-disc pl-5 space-y-1">
                {extractedFacts.uncertainties.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          )}

          <Card className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Structured Extracted Facts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-slate-400 uppercase text-[10px] font-bold block">Primary Event</span>
                <p className="text-white font-semibold">{extractedFacts?.event || article.title}</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="text-slate-400 uppercase text-[10px] font-bold block">Key Numbers & Dates</span>
                <p className="text-emerald-400 font-mono font-bold">
                  {extractedFacts?.numbers?.join(', ') || 'No statistical numbers extracted'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Raw Original Source */}
      {activeTab === 'SOURCE' && (
        <Card className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Raw Feed Source Data</h3>
          <div className="space-y-2 text-xs">
            <span className="text-slate-400 font-semibold block">Raw Title:</span>
            <p className="text-white font-mono bg-slate-950 p-3 rounded-xl border border-slate-800">{article.original_title || article.title}</p>
            <span className="text-slate-400 font-semibold block mt-4">Raw Description:</span>
            <p className="text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">{article.original_description || article.excerpt}</p>
          </div>
        </Card>
      )}
    </div>
  );
}
