import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Globe, Tag as TagIcon } from 'lucide-react';
import { getPublishedArticles } from '@/lib/db/supabase';
import { getLanguages, getArticleTranslations } from '@/lib/db/automationStore';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export const revalidate = 60; // ISR 60 seconds

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const [languages, translations, articles] = await Promise.all([
    getLanguages(),
    getArticleTranslations(),
    getPublishedArticles(),
  ]);

  const targetLang = languages.find((l) => l.code.toLowerCase() === lang.toLowerCase());
  if (!targetLang) return { title: 'Not Found' };

  const trans = translations.find(
    (t) => t.slug.toLowerCase() === slug.toLowerCase() && t.language_id === targetLang.id
  );

  if (!trans) return { title: 'Translation Not Found' };

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://palgharkhabar.com';

  // Section 16 & 38: Hreflang Generation ONLY for published translations
  const alternatedLangs: Record<string, string> = {
    en: `${baseUrl}/news/${slug}`,
    [targetLang.code]: `${baseUrl}/${targetLang.code}/news/${trans.slug}`,
  };

  return {
    title: `${trans.seo_title || trans.title} | Palghar Khabar`,
    description: trans.meta_description || trans.excerpt,
    alternates: {
      canonical: `${baseUrl}/${targetLang.code}/news/${trans.slug}`,
      languages: alternatedLangs,
    },
  };
}

export default async function LocalizedArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  const [languages, translations, articles] = await Promise.all([
    getLanguages(),
    getArticleTranslations(),
    getPublishedArticles(),
  ]);

  const targetLang = languages.find((l) => l.code.toLowerCase() === lang.toLowerCase());
  if (!targetLang) notFound();

  const trans = translations.find(
    (t) => t.slug.toLowerCase() === slug.toLowerCase() && t.language_id === targetLang.id
  );

  if (!trans) notFound();

  const parentArticle = articles.find((a) => a.id === trans.article_id);

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans" dir={targetLang.direction}>
      {/* Top Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Newsroom
        </Link>

        {/* Language Switcher */}
        <LanguageSwitcher articleId={trans.article_id} />
      </div>

      <article className="space-y-6">
        {/* Category & Language Badge */}
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-950 text-brand-300 border border-brand-800">
            {parentArticle?.category_name || 'News'}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" /> {targetLang.native_name}
          </span>
        </div>

        {/* Localized Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-extrabold text-white leading-tight">
          {trans.title}
        </h1>

        {/* Localized Excerpt */}
        {trans.excerpt && (
          <p className="text-lg text-slate-300 font-serif leading-relaxed border-l-4 border-brand-500 pl-4 py-1">
            {trans.excerpt}
          </p>
        )}

        {/* Localized Content Body */}
        <div
          className="prose prose-invert max-w-none text-slate-200 text-base leading-relaxed space-y-6 pt-4 font-normal"
          dangerouslySetInnerHTML={{ __html: trans.content }}
        />
      </article>
    </div>
  );
}
