'use client';

import React, { useEffect, useState } from 'react';
import { Code, CheckCircle2, AlertTriangle, Info, FileText, Globe } from 'lucide-react';
import { getPublishedArticles, getCategories } from '@/lib/db/supabase';
import { getSEOSettings } from '@/lib/db/seoSettings';
import {
  generateNewsArticleJsonLd,
  generateOrganizationJsonLd,
  generateWebSiteJsonLd,
  generateBreadcrumbJsonLd,
} from '@/lib/seo/schema';
import { Article, Category, SEOSettings } from '@/lib/types';

export default function SchemaTestDiagnosticPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SEOSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedArticleId, setSelectedArticleId] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [arts, cats, setts] = await Promise.all([
          getPublishedArticles(),
          getCategories(),
          getSEOSettings(),
        ]);
        setArticles(arts);
        setCategories(cats);
        setSettings(setts);
        if (arts.length > 0) {
          setSelectedArticleId(arts[0].id);
        }
      } catch (err) {
        console.error('Failed to load schema test data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !settings) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading schema diagnostic engine...
      </div>
    );
  }

  const selectedArticle = articles.find((a) => a.id === selectedArticleId) || articles[0];
  const baseUrl = settings.canonical_base_url || 'https://palgharkhabar.com';

  const newsArticleJsonLd = selectedArticle ? generateNewsArticleJsonLd(selectedArticle, settings) : null;
  const organizationJsonLd = generateOrganizationJsonLd(settings);
  const webSiteJsonLd = generateWebSiteJsonLd(settings);

  // Field validation checks for selected article
  const checkResults = selectedArticle ? [
    { label: 'headline (Headline / Title)', valid: !!selectedArticle.title, val: selectedArticle.title },
    { label: 'image (Featured or OG Image)', valid: !!(selectedArticle.featured_image || selectedArticle.og_image || settings.default_og_image), val: selectedArticle.featured_image || selectedArticle.og_image || settings.default_og_image },
    { label: 'datePublished (ISO Published Date)', valid: !!(selectedArticle.published_at || selectedArticle.created_at), val: selectedArticle.published_at || selectedArticle.created_at },
    { label: 'dateModified (ISO Modified Date)', valid: true, val: selectedArticle.updated_at || selectedArticle.published_at || selectedArticle.created_at },
    { label: 'author (Person Schema)', valid: !!selectedArticle.author_name, val: selectedArticle.author_name || 'Palghar News Desk' },
    { label: 'publisher (Organization Schema)', valid: !!settings.organization_name, val: settings.organization_name },
    { label: 'mainEntityOfPage (Canonical URL)', valid: true, val: `${baseUrl}/news/${selectedArticle.slug}` },
    { label: 'description (Excerpt / Meta Description)', valid: !!(selectedArticle.meta_description || selectedArticle.excerpt), val: selectedArticle.meta_description || selectedArticle.excerpt },
  ] : [];

  return (
    <div className="space-y-6 font-sans">
      {/* Notice Banner (Section 23 requirement) */}
      <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-800 flex items-center gap-3 text-sky-200 text-xs">
        <Info className="w-5 h-5 text-sky-400 shrink-0" />
        <p>
          <strong>Internal Schema Diagnostic:</strong> This tool validates structured data JSON-LD field completeness. It is an internal diagnostic and does not claim official Google Rich Results validation.
        </p>
      </div>

      {/* Article Selector Dropdown */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <label className="block text-xs font-mono font-bold text-slate-300">
          Select Published Article to Inspect Schema
        </label>
        <select
          value={selectedArticleId}
          onChange={(e) => setSelectedArticleId(e.target.value)}
          className="w-full max-w-xl p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
        >
          {articles.map((art) => (
            <option key={art.id} value={art.id}>
              {art.title} ({art.slug})
            </option>
          ))}
        </select>
      </div>

      {/* Diagnostic Field Completeness Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
          <Code className="w-5 h-5 text-brand-400" />
          <span>NewsArticle Schema Field Checklist</span>
        </h3>

        <div className="space-y-2">
          {checkResults.map((check, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs"
            >
              <div className="flex items-center gap-3">
                {check.valid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <span className="font-mono text-slate-300 font-semibold">{check.label}</span>
              </div>
              <span className="font-mono text-slate-400 max-w-md truncate text-[11px]">
                {check.val || 'MISSING'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* JSON-LD Raw Code Inspector */}
      {newsArticleJsonLd && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-mono font-bold text-slate-300">Generated NewsArticle JSON-LD Output</h3>
          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto">
            {JSON.stringify(newsArticleJsonLd, null, 2)}
          </pre>
        </div>
      )}

      {/* Site-wide Schemas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-mono font-bold text-slate-300">Organization JSON-LD Schema</h3>
          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto">
            {JSON.stringify(organizationJsonLd, null, 2)}
          </pre>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-mono font-bold text-slate-300">WebSite JSON-LD Schema</h3>
          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto">
            {JSON.stringify(webSiteJsonLd, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
