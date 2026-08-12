'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Search, Sparkles, FileText } from 'lucide-react';
import { generateFactCheckReport } from '@/lib/db/aiNewsroomStore';
import { getPublishedArticles } from '@/lib/db/supabase';
import { Article } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function FactCheckAssistantPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [checking, setChecking] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getPublishedArticles();
        setArticles(data);
        if (data.length > 0) {
          setSelectedArticleId(data[0].id);
        }
      } catch (err) {
        console.error('Failed to load articles for fact-checking:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleRunFactCheck = async () => {
    if (!selectedArticleId) return;
    setChecking(true);
    try {
      const res = await generateFactCheckReport(selectedArticleId);
      setReport(res);
    } catch (err) {
      console.error('Fact check failed:', err);
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading fact-check assistant...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">AI Fact-Check Assistant</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 27: Cross-verify article claims against stored source evidence. Output is an editorial review aid.
          </p>
        </div>
      </div>

      {/* Select Article Bar */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
        <div className="w-full sm:w-2/3 space-y-1">
          <label className="font-bold text-slate-300">Select Article to Fact-Check</label>
          <select
            value={selectedArticleId}
            onChange={(e) => setSelectedArticleId(e.target.value)}
            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
          >
            {articles.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={handleRunFactCheck} disabled={checking} className="w-full sm:w-auto px-6 py-3 font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{checking ? 'Analyzing Claims...' : 'Run Fact-Check Audit'}</span>
        </Button>
      </div>

      {/* Fact Check Report Display */}
      {report && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 font-mono text-xs">
          <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <span>Fact-Check Audit: {report.article_title}</span>
          </h3>

          <div className="space-y-4">
            {report.claims.map((c: any, idx: number) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white font-sans text-sm">&quot;{c.claim}&quot;</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    c.status === 'SUPPORTED'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border-amber-800'
                  }`}>
                    {c.status}
                  </span>
                </div>
                <p className="text-slate-400 font-serif text-xs leading-relaxed">
                  Evidence: {c.evidence}
                </p>
                <div className="text-[10px] text-emerald-400 font-bold">
                  Evidence Confidence: {Math.round(c.confidence * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
