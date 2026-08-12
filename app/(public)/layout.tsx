import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BreakingTicker } from '@/components/BreakingTicker';
import { getCategories, getPublishedArticles } from '@/lib/db/supabase';
import { getSEOSettings } from '@/lib/db/seoSettings';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/JsonLd';
import { AdSenseScriptProvider } from '@/components/AdSenseScriptProvider';
import { GA4ScriptProvider } from '@/components/GA4ScriptProvider';
import { AdSlot } from '@/components/AdSlot';

export const revalidate = 60; // ISR revalidation

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [categories, allArticles, seoSettings] = await Promise.all([
    getCategories(),
    getPublishedArticles(),
    getSEOSettings(),
  ]);

  const breakingArticles = allArticles.filter((a) => a.is_breaking);

  return (
    <>
      {/* Centralized GA4 Script Provider (Section 3) */}
      <GA4ScriptProvider />

      {/* Centralized AdSense Script Provider (Section 6) */}
      <AdSenseScriptProvider />

      {/* Search Console & Bing Verification Meta Tags (Section 27) */}
      {seoSettings.google_search_console_verification && (
        <head>
          <meta
            name="google-site-verification"
            content={seoSettings.google_search_console_verification}
          />
          {seoSettings.bing_verification && (
            <meta name="msvalidate.01" content={seoSettings.bing_verification} />
          )}
        </head>
      )}

      {/* Global Site Structured Data Schemas (Sections 21 & 22) */}
      <OrganizationJsonLd settings={seoSettings} />
      <WebSiteJsonLd settings={seoSettings} />

      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-brand-500 selection:text-white font-sans">
        <Navbar categories={categories} />
        
        {/* Header Ad Placement */}
        <AdSlot slug="HEADER" className="max-w-7xl mx-auto w-full px-4 my-2" />

        <BreakingTicker articles={breakingArticles.length > 0 ? breakingArticles : allArticles.slice(0, 3)} />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
          {children}
        </main>

        {/* Footer Ad Placement */}
        <AdSlot slug="FOOTER" className="max-w-7xl mx-auto w-full px-4 my-4" />
        <Footer />
      </div>
    </>
  );
}
