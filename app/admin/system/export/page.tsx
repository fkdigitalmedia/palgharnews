'use client';

import React, { useState } from 'react';
import { Download, Database, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { getPublishedArticles, getCategories, getSources, getAuthors, getTags } from '@/lib/db/supabase';
import { exportToCSV } from '@/lib/utils/csvExporter';
import { Button } from '@/components/ui/Button';

export default function ApplicationExportPage() {
  const [exporting, setExporting] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const handleExportArticles = async () => {
    setExporting('articles');
    const articles = await getPublishedArticles();
    const cleanData = articles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      category_name: a.category_name,
      author_name: a.author_name,
      status: a.status,
      published_at: a.published_at,
    }));
    exportToCSV(`palghar_khabar_articles_${Date.now()}`, cleanData);
    setExporting(null);
    setStatusMsg('Articles metadata exported successfully.');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleExportCategories = async () => {
    setExporting('categories');
    const cats = await getCategories();
    exportToCSV(`palghar_khabar_categories_${Date.now()}`, cats);
    setExporting(null);
    setStatusMsg('Categories exported successfully.');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleExportSources = async () => {
    setExporting('sources');
    const sources = await getSources();
    const cleanSources = sources.map((s) => ({
      id: s.id,
      name: s.name,
      website_url: s.website_url,
      feed_url: s.feed_url,
      is_active: s.is_active,
      trusted_for_automation: s.trusted_for_automation,
    }));
    exportToCSV(`palghar_khabar_sources_${Date.now()}`, cleanSources);
    setExporting(null);
    setStatusMsg('Sources exported successfully.');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleExportAuthors = async () => {
    setExporting('authors');
    const authors = await getAuthors();
    const cleanAuthors = authors.map((a) => ({
      id: a.id,
      name: a.name,
      slug: a.slug,
      bio: a.bio,
      role: a.role,
    }));
    exportToCSV(`palghar_khabar_authors_${Date.now()}`, cleanAuthors);
    setExporting(null);
    setStatusMsg('Authors exported successfully.');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-serif font-bold text-white">Application Metadata & Content Export</h2>
        </div>
        <p className="text-xs text-slate-400">
          Section 20: Export safe content metadata and site configurations. Secret API keys and private auth tokens are automatically excluded.
        </p>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-base font-serif font-bold text-white">Export Article Headlines & Metadata</h3>
          <p className="text-xs text-slate-400">
            Export published article titles, slugs, categories, authors, and publication dates in CSV format.
          </p>
          <Button onClick={handleExportArticles} disabled={!!exporting} className="w-full flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            <span>{exporting === 'articles' ? 'Exporting...' : 'Download Articles CSV'}</span>
          </Button>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-base font-serif font-bold text-white">Export Categories & Taxonomy</h3>
          <p className="text-xs text-slate-400">
            Export category hierarchy, slugs, display ordering, and SEO titles.
          </p>
          <Button onClick={handleExportCategories} disabled={!!exporting} className="w-full flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            <span>{exporting === 'categories' ? 'Exporting...' : 'Download Categories CSV'}</span>
          </Button>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-base font-serif font-bold text-white">Export News Sources & RSS Configs</h3>
          <p className="text-xs text-slate-400">
            Export registered news source URLs, RSS feed endpoints, and automation trust flags.
          </p>
          <Button onClick={handleExportSources} disabled={!!exporting} className="w-full flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            <span>{exporting === 'sources' ? 'Exporting...' : 'Download Sources CSV'}</span>
          </Button>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-base font-serif font-bold text-white">Export Authors & Bylines</h3>
          <p className="text-xs text-slate-400">
            Export public author profiles, roles, bios, and slugs.
          </p>
          <Button onClick={handleExportAuthors} disabled={!!exporting} className="w-full flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            <span>{exporting === 'authors' ? 'Exporting...' : 'Download Authors CSV'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
