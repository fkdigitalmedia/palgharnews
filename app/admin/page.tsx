'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Clock,
  CheckCircle,
  Rss,
  Bot,
  Eye,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { getAllArticlesAdmin, getSources, getAIProviders } from '@/lib/db/supabase';
import { Article, Source, AIProviderConfig } from '@/lib/types';

export default function AdminDashboardPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [aiProviders, setAiProviders] = useState<AIProviderConfig[]>([]);

  useEffect(() => {
    Promise.all([getAllArticlesAdmin(), getSources(), getAIProviders()]).then(
      ([arts, srcs, provs]) => {
        setArticles(arts);
        setSources(srcs);
        setAiProviders(provs);
      }
    );
  }, []);

  const totalArticles = articles.length;
  const publishedCount = articles.filter((a) => a.status === 'PUBLISHED').length;
  const pendingCount = articles.filter((a) => a.status === 'PENDING_REVIEW' || a.status === 'AI_DRAFT').length;
  const activeSourcesCount = sources.filter((s) => s.is_active).length;
  const totalViews = articles.reduce((acc, a) => acc + (a.view_count || 0), 0);

  return (
    <div className="space-y-8 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">Executive Publishing Dashboard</h1>
          <p className="text-xs text-slate-400">Overview of feed intake, AI draft generation, review queues, and live traffic analytics.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/articles/new"
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow"
          >
            <Plus className="w-4 h-4" /> Create Article
          </Link>
          <Link
            href="/admin/review-queue"
            className="px-4 py-2 rounded-lg bg-accent-600 hover:bg-accent-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow"
          >
            <Clock className="w-4 h-4" /> Review Queue ({pendingCount})
          </Link>
        </div>
      </div>

      {/* Metrics Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Published</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{publishedCount}</div>
          <p className="text-[11px] text-slate-400">Out of {totalArticles} total items processed</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Editor Review</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">{pendingCount}</div>
          <p className="text-[11px] text-slate-400">Awaiting approval or schedule</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Active RSS Sources</span>
            <Rss className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{activeSourcesCount}</div>
          <p className="text-[11px] text-slate-400">Out of {sources.length} configured channels</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Reader Views</span>
            <Eye className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-300 font-mono">{totalViews.toLocaleString()}</div>
          <p className="text-[11px] text-slate-400">Organic public site traffic</p>
        </div>
      </div>

      {/* SVG Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Analytics Chart */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-400" /> Publishing Activity & Traffic Velocity
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">Last 7 Days</span>
          </div>

          <div className="h-48 flex items-end justify-between gap-4 pt-6 px-4 border-b border-slate-800/80">
            {[
              { day: 'Mon', count: 12, height: '40%' },
              { day: 'Tue', count: 18, height: '60%' },
              { day: 'Wed', count: 24, height: '80%' },
              { day: 'Thu', count: 15, height: '50%' },
              { day: 'Fri', count: 28, height: '90%' },
              { day: 'Sat', count: 22, height: '70%' },
              { day: 'Sun', count: 30, height: '100%' },
            ].map((bar) => (
              <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[10px] text-slate-400 font-mono">{bar.count}</span>
                <div
                  style={{ height: bar.height }}
                  className="w-full bg-gradient-to-t from-brand-600 to-brand-400 rounded-t-md hover:from-brand-500 hover:to-brand-300 transition-all cursor-pointer"
                />
                <span className="text-[11px] text-slate-400 font-semibold">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Provider Status Panel */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Bot className="w-4 h-4 text-emerald-400" /> AI Provider Fallback Status
          </h3>
          <div className="space-y-3">
            {aiProviders.map((p, idx) => (
              <div key={p.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-2">
                    <span>{idx + 1}. {p.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">({p.default_model})</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Priority #{p.priority}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  p.is_enabled ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-900 text-slate-500'
                }`}>
                  {p.is_enabled ? 'ACTIVE' : 'OFF'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Articles Stream */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white">Recent Articles in Pipeline</h3>
          <Link href="/admin/articles" className="text-xs text-brand-400 hover:underline font-semibold">View All Articles &rarr;</Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">Headline</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3">Duplicate Check</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {articles.slice(0, 5).map((art) => (
                <tr key={art.id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-slate-100 max-w-xs truncate">{art.title}</td>
                  <td className="p-3 text-brand-400 font-medium">{art.category_name}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                      art.status === 'PUBLISHED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                      art.status === 'PENDING_REVIEW' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {art.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 rounded text-emerald-400 border border-slate-800">
                      {art.duplicate_status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/admin/articles/${art.id}/edit`} className="text-brand-400 hover:underline font-bold">
                      Edit &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
