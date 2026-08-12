'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  ExternalLink,
  ShieldCheck,
  Eye,
  X,
  FileCode,
  Link as LinkIcon,
} from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { getSEOSettings } from '@/lib/db/seoSettings';
import {
  getArticleDiagnostic,
  ArticleIndexingDiagnostic,
} from '@/lib/seo/auditEngine';
import { Article, SEOSettings } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';

export default function IndexingMonitorPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [settings, setSettings] = useState<SEOSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDiag, setSelectedDiag] = useState<ArticleIndexingDiagnostic | null>(null);
  const [searchFilter, setSearchFilter] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [arts, setts] = await Promise.all([
          getPublishedArticles(),
          getSEOSettings(),
        ]);
        setArticles(arts);
        setSettings(setts);
      } catch (err) {
        console.error('Failed to load indexing monitor data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading indexing monitor data...
      </div>
    );
  }

  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';
  const diagnostics = articles
    .filter((a) => a.status === 'PUBLISHED' && !a.deleted_at)
    .map((a) => getArticleDiagnostic(a, articles, baseUrl))
    .filter((d) => d.article.title.toLowerCase().includes(searchFilter.toLowerCase()));

  return (
    <div className="space-y-6 font-sans">
      {/* Policy Disclaimer Banner (Section 30 compliance) */}
      <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/60 flex items-start gap-3 text-amber-200 text-xs">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-amber-300">Legitimate Crawl & Indexing Infrastructure Active</p>
          <p className="leading-relaxed text-amber-200/90">
            Per Google Search Guidelines, standard news articles are indexed via dynamic XML Sitemaps, RSS feeds, and internal link discovery paths. We do not use prohibited instant-indexing hacks or fake Indexing API calls for ordinary news.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles in monitor..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
          <span>Total Published: <strong className="text-white">{articles.length}</strong></span>
          <span>In Sitemap: <strong className="text-emerald-400">{diagnostics.filter(d => d.inSitemap).length}</strong></span>
        </div>
      </div>

      {/* Indexing Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Article</th>
                <th className="px-4 py-4">Published Date</th>
                <th className="px-4 py-4">Sitemap</th>
                <th className="px-4 py-4">Last Updated</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Diagnostic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {diagnostics.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No articles found matching search criteria.
                  </td>
                </tr>
              ) : (
                diagnostics.map((diag) => (
                  <tr key={diag.article.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-bold text-white line-clamp-1">{diag.article.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">{diag.canonicalUrl}</div>
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 whitespace-nowrap">
                      {diag.pubDateFormatted}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {diag.inSitemap ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono text-[10px] font-bold">
                          IN SITEMAP
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 font-mono text-[10px] font-bold">
                          EXCLUDED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 whitespace-nowrap">
                      {diag.modDateFormatted}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-extrabold ${
                          diag.status === 'IN_SITEMAP'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : diag.status === 'NOINDEX'
                            ? 'bg-sky-950 text-sky-300 border border-sky-800'
                            : diag.status === 'ORPHANED'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}
                      >
                        {diag.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedDiag(diag)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-brand-600 text-slate-300 hover:text-white transition-colors"
                        title="View Detailed Diagnostic"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Article Detailed Diagnostic Drawer Modal */}
      {selectedDiag && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-brand-400 uppercase tracking-wider">
                  Technical Indexing Diagnostic
                </span>
                <h3 className="text-xl font-serif font-bold text-white">{selectedDiag.article.title}</h3>
              </div>
              <button
                onClick={() => setSelectedDiag(null)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-mono text-[10px]">Canonical URL</span>
                <p className="font-mono text-brand-300 break-all">{selectedDiag.canonicalUrl}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-mono text-[10px]">Robots Configuration</span>
                <p className="font-mono font-bold text-white">{selectedDiag.robotsState}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-mono text-[10px]">Sitemap Inclusion</span>
                <p className="font-mono font-bold text-emerald-400">
                  {selectedDiag.inSitemap ? 'Included (/sitemap.xml)' : 'Excluded'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-mono text-[10px]">Internal Discovery Links</span>
                <p className={`font-mono font-bold ${selectedDiag.isOrphan ? 'text-amber-400' : 'text-white'}`}>
                  {selectedDiag.internalLinkCount} paths {selectedDiag.isOrphan && '(ORPHANED)'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-mono text-[10px]">Publication Date</span>
                <p className="font-mono text-slate-300">{selectedDiag.pubDateFormatted}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-mono text-[10px]">Last Modified Date</span>
                <p className="font-mono text-slate-300">{selectedDiag.modDateFormatted}</p>
              </div>
            </div>

            {/* Source Attribution & Schema */}
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-slate-400">NewsArticle Structured Data Schema</span>
                  <span className="font-mono font-bold text-emerald-400">{selectedDiag.schemaStatus}</span>
                </div>
                {selectedDiag.schemaIssues.length > 0 && (
                  <ul className="list-disc list-inside text-rose-300 text-[11px] space-y-1">
                    {selectedDiag.schemaIssues.map((iss, i) => (
                      <li key={i}>{iss}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
                <span className="font-mono text-[10px] text-slate-500">Source Attribution</span>
                <p className="text-slate-200">{selectedDiag.sourceAttribution}</p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedDiag(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
              >
                Close Diagnostic
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
