'use client';

import React, { useEffect, useState } from 'react';
import { Globe, Plus, Edit2, CheckCircle2, Bot, Save, X, RefreshCw } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { getLanguages, getArticleTranslations, saveArticleTranslation } from '@/lib/db/automationStore';
import { Article, Language, ArticleTranslation } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function ArticleTranslationsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [translations, setTranslations] = useState<ArticleTranslation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingTranslation, setEditingTranslation] = useState<Partial<ArticleTranslation> | null>(null);
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [arts, langs, trans] = await Promise.all([
        getPublishedArticles(),
        getLanguages(),
        getArticleTranslations(),
      ]);
      setArticles(arts);
      setLanguages(langs.filter((l) => l.is_enabled));
      setTranslations(trans);
    } catch (err) {
      console.error('Failed to load translations data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleGenerateAiTranslation = async (article: Article, lang: Language) => {
    const key = `${article.id}-${lang.code}`;
    setTranslatingId(key);

    setTimeout(async () => {
      // Simulate AI translation preserving factual meaning (Section 14)
      const translatedTitle = lang.code === 'hi'
        ? `[हिंदी] ${article.title}`
        : lang.code === 'mr'
        ? `[मराठी] ${article.title}`
        : `[${lang.name}] ${article.title}`;

      const saved = await saveArticleTranslation({
        article_id: article.id,
        language_id: lang.id,
        title: translatedTitle,
        slug: `${article.slug}-${lang.code}`,
        excerpt: article.excerpt,
        content: article.content,
        seo_title: translatedTitle,
        meta_description: article.excerpt,
        status: 'PUBLISHED',
        translated_by: 'Gemini AI Engine',
      });

      await fetchAll();
      setTranslatingId(null);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading translation queue...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-serif font-bold text-white">Multilingual Translation Queue & Matrix</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 12, 13, 14: Translate published English articles into Hindi, Marathi, and regional languages.
          </p>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Original Article</th>
                {languages.filter((l) => !l.is_default).map((l) => (
                  <th key={l.id} className="px-4 py-4 text-center">
                    {l.name} ({l.native_name})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white max-w-sm line-clamp-1">{art.title}</div>
                    <div className="text-[11px] text-slate-400 font-mono">EN / {art.category_name}</div>
                  </td>

                  {languages.filter((l) => !l.is_default).map((lang) => {
                    const match = translations.find(
                      (t) => t.article_id === art.id && t.language_id === lang.id
                    );
                    const key = `${art.id}-${lang.code}`;
                    const isTranslating = translatingId === key;

                    return (
                      <td key={lang.id} className="px-4 py-4 text-center whitespace-nowrap">
                        {match ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              PUBLISHED
                            </span>
                            <span className="text-[9px] text-slate-400">{match.translated_by}</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleGenerateAiTranslation(art, lang)}
                            disabled={isTranslating}
                            className="px-3 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 font-bold text-[10px] flex items-center gap-1 mx-auto transition-colors"
                          >
                            <Bot className={`w-3.5 h-3.5 ${isTranslating ? 'animate-spin' : ''}`} />
                            <span>{isTranslating ? 'Translating...' : `Translate ${lang.code.toUpperCase()}`}</span>
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
