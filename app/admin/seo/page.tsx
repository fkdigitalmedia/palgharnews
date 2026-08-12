'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileCode,
  Globe,
  RefreshCw,
  Search,
  ShieldAlert,
  Sliders,
  XCircle,
} from 'lucide-react';
import { runSEOAudit } from '@/lib/seo/auditEngine';
import { SEOAuditSummary, SEOIssueSeverity } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function SEOAuditDashboardPage() {
  const [audit, setAudit] = useState<SEOAuditSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<'ALL' | SEOIssueSeverity>('ALL');

  const fetchAudit = async () => {
    setLoading(true);
    try {
      const res = await runSEOAudit();
      setAudit(res);
    } catch (err) {
      console.error('Failed to run SEO audit:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  if (loading || !audit) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-brand-400 font-mono">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span>Running Technical SEO Diagnostic Audit...</span>
        </div>
      </div>
    );
  }

  const filteredIssues = audit.issues.filter(
    (iss) => severityFilter === 'ALL' || iss.severity === severityFilter
  );

  return (
    <div className="space-y-8">
      {/* Top Banner & Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Health Score Card */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              Technical SEO Health
            </span>
            <Activity className="w-5 h-5 text-brand-400" />
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-6xl font-serif font-extrabold text-white">
              {audit.healthScore}%
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                audit.healthScore >= 80
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : audit.healthScore >= 50
                  ? 'bg-amber-950 text-amber-300 border-amber-800'
                  : 'bg-rose-950 text-rose-300 border-rose-800'
              }`}
            >
              {audit.healthScore >= 80 ? 'EXCELLENT' : audit.healthScore >= 50 ? 'NEEDS ATTENTION' : 'CRITICAL'}
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Deterministic technical health score based on title/description validity, canonical cleanliness, indexing readiness, and orphan detection.
          </p>

          <Button
            onClick={fetchAudit}
            variant="outline"
            className="w-full flex items-center justify-center gap-2 border-slate-700 text-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Run SEO Audit</span>
          </Button>
        </div>

        {/* System Status Metrics Cards Grid */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Indexed-Ready</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">{audit.indexedReadyArticles}</p>
            <p className="text-[10px] text-slate-500">Out of {audit.publishedArticles} published</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Missing Metadata</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">{audit.missingMetadataCount}</p>
            <p className="text-[10px] text-slate-500">No excerpt or description</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Orphan Articles</span>
              <XCircle className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">{audit.orphanArticlesCount}</p>
            <p className="text-[10px] text-slate-500">0 internal link paths</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Noindex Articles</span>
              <ShieldAlert className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">{audit.noindexArticlesCount}</p>
            <p className="text-[10px] text-slate-500">Excluded from search</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Duplicate Titles</span>
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">{audit.duplicateTitlesCount}</p>
            <p className="text-[10px] text-slate-500">Conflicting titles</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Duplicate Descs</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">{audit.duplicateDescriptionsCount}</p>
            <p className="text-[10px] text-slate-500">Shared descriptions</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>Sitemap Status</span>
              <Globe className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-bold text-emerald-400 font-mono mt-2">{audit.sitemapStatus}</p>
            <p className="text-[10px] text-slate-500">/sitemap.xml active</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>RSS Status</span>
              <FileCode className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-bold text-emerald-400 font-mono mt-2">{audit.rssStatus}</p>
            <p className="text-[10px] text-slate-500">/rss.xml active</p>
          </div>
        </div>
      </div>

      {/* SEO Issues Diagnostic List */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-serif font-bold text-white">Diagnostic Issues Log</h3>
            <p className="text-xs text-slate-400">
              Deterministic checks across published articles, categories, and technical parameters ({filteredIssues.length} items)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-slate-400" />
            {(['ALL', 'ERROR', 'WARNING', 'INFO'] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors ${
                  severityFilter === sev
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            No issues found matching the selected filter severity.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredIssues.map((iss) => (
              <div
                key={iss.id}
                className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs"
              >
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold shrink-0 mt-0.5 ${
                    iss.severity === 'ERROR'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                      : iss.severity === 'WARNING'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : 'bg-sky-950 text-sky-300 border border-sky-800'
                  }`}
                >
                  {iss.severity}
                </span>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400 font-semibold">{iss.category}</span>
                    {iss.entityTitle && (
                      <span className="text-slate-300 font-bold">• {iss.entityTitle}</span>
                    )}
                  </div>
                  <p className="text-slate-200">{iss.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
