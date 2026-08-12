'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Users,
  FileText,
  Clock,
  TrendingUp,
  FolderTree,
  Rss,
  Download,
  Calendar,
  Info,
} from 'lucide-react';
import { getAnalyticsOverview } from '@/lib/db/analyticsStore';
import { AnalyticsPeriodSummary } from '@/lib/types';
import { exportToCSV } from '@/lib/utils/csvExporter';

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState<AnalyticsPeriodSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [dateRange, setDateRange] = useState<string>('30d');

  useEffect(() => {
    async function loadOverview() {
      setLoading(true);
      try {
        const res = await getAnalyticsOverview();
        setData(res);
      } catch (err) {
        console.error('Failed to fetch analytics overview:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOverview();
  }, [dateRange]);

  if (loading || !data) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading real-time analytics data...
      </div>
    );
  }

  const handleExportCSV = () => {
    exportToCSV('analytics_overview', ['Metric', 'Value'], [
      ['Total Page Views', data.totalViews],
      ['Unique Visitors', data.uniqueVisitors],
      ['Published Articles', data.publishedArticles],
      ['Articles Today', data.articlesToday],
      ['Views Today', data.viewsToday],
      ['Views This Week', data.viewsThisWeek],
      ['Views This Month', data.viewsThisMonth],
      ['Top Article', data.topArticleTitle],
      ['Top Category', data.topCategoryName],
      ['Top Source', data.topSourceName],
    ]);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Top Filter & Export Control Bar (Section 41 & 42) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-mono font-bold text-slate-300">Time Window:</span>
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
            {['today', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1 rounded-lg uppercase transition-all ${
                  dateRange === range
                    ? 'bg-brand-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-colors flex items-center gap-2"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Main Metric Cards Grid (Section 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Page Views */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total Page Views</span>
            <BarChart3 className="w-4 h-4 text-brand-400" />
          </div>
          <p className="text-3xl font-serif font-extrabold text-white font-mono">{data.totalViews}</p>
          <p className="text-[10px] text-slate-500 font-mono">First-party telemetry</p>
        </div>

        {/* Unique Visitors */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Unique Visitors</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-serif font-extrabold text-white font-mono">{data.uniqueVisitors}</p>
          <p className="text-[10px] text-slate-500 font-mono">Hashed session aggregation</p>
        </div>

        {/* Published Articles */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Published Articles</span>
            <FileText className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-3xl font-serif font-extrabold text-white font-mono">{data.publishedArticles}</p>
          <p className="text-[10px] text-slate-500 font-mono">{data.articlesToday} published today</p>
        </div>

        {/* Views Today */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Views Today</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-serif font-extrabold text-white font-mono">{data.viewsToday}</p>
          <p className="text-[10px] text-slate-500 font-mono">{data.viewsThisWeek} this week</p>
        </div>
      </div>

      {/* Period Comparisons (Section 1) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <span>Period Traffic Comparisons</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-semibold block">Today vs Yesterday</span>
            {data.todayVsYesterdayDiffPercent !== null ? (
              <span className="text-lg font-mono font-bold text-emerald-400">
                +{data.todayVsYesterdayDiffPercent}%
              </span>
            ) : (
              <span className="text-xs font-mono text-slate-500 italic">Not enough data</span>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-semibold block">This Week vs Last Week</span>
            {data.thisWeekVsLastWeekDiffPercent !== null ? (
              <span className="text-lg font-mono font-bold text-emerald-400">
                +{data.thisWeekVsLastWeekDiffPercent}%
              </span>
            ) : (
              <span className="text-xs font-mono text-slate-500 italic">Not enough data</span>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 font-semibold block">This Month vs Last Month</span>
            {data.thisMonthVsLastMonthDiffPercent !== null ? (
              <span className="text-lg font-mono font-bold text-emerald-400">
                +{data.thisMonthVsLastMonthDiffPercent}%
              </span>
            ) : (
              <span className="text-xs font-mono text-slate-500 italic">Not enough data</span>
            )}
          </div>
        </div>
      </div>

      {/* Top Performers Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block font-bold">Top Article</span>
          <p className="text-sm font-serif font-bold text-white line-clamp-2">{data.topArticleTitle}</p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block font-bold">Top Category</span>
          <p className="text-sm font-serif font-bold text-emerald-400">{data.topCategoryName}</p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block font-bold">Top Source Feed</span>
          <p className="text-sm font-serif font-bold text-sky-400">{data.topSourceName}</p>
        </div>
      </div>
    </div>
  );
}
