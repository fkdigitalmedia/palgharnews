'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { validateContentQualityGate } from '@/lib/db/automationStore';
import { Article } from '@/lib/types';

export default function QualityGatePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getPublishedArticles();
        setArticles(data);
        if (data.length > 0) setSelectedArticle(data[0]);
      } catch (err) {
        console.error('Failed to load quality gate articles:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !selectedArticle) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading quality gate test suit...
      </div>
    );
  }

  const gateResult = validateContentQualityGate(selectedArticle);

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-serif font-bold text-white">Content Quality Gate Simulator</h2>
        </div>
        <p className="text-xs text-slate-400">
          Section 9: Deterministic content verification gate evaluating title length, word count, attribution, category, author, and SEO completeness.
        </p>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-mono font-bold text-slate-300">Select Article to Audit</label>
          <select
            value={selectedArticle.id}
            onChange={(e) => {
              const match = articles.find((a) => a.id === e.target.value);
              if (match) setSelectedArticle(match);
            }}
            className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none font-mono"
          >
            {articles.map((art) => (
              <option key={art.id} value={art.id}>
                {art.title}
              </option>
            ))}
          </select>
        </div>

        {/* Audit Results Card */}
        <div className={`p-6 rounded-2xl border-2 space-y-4 ${
          gateResult.passed ? 'bg-emerald-950/40 border-emerald-800' : 'bg-rose-950/40 border-rose-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono font-bold text-sm">
              {gateResult.passed ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300">PASSED QUALITY GATE (ELIGIBLE FOR AUTO-PUBLISH)</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-400" />
                  <span className="text-rose-300">FAILED QUALITY GATE (ROUTED TO EDITORIAL REVIEW)</span>
                </>
              )}
            </div>
          </div>

          {!gateResult.passed && (
            <div className="space-y-2 pt-2 border-t border-rose-800/80">
              <span className="text-xs font-mono font-bold text-rose-200 uppercase">Failure Reasons:</span>
              <ul className="list-disc list-inside text-xs text-rose-200/90 font-mono space-y-1">
                {gateResult.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
