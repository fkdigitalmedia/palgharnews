import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Search as SearchIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPublicSearchResults } from '@/lib/db/supabase';
import { HorizontalNewsCard } from '@/components/NewsCard';

export const revalidate = 0; // Dynamic search

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  const cleanQuery = (q || '').trim();

  return {
    title: cleanQuery ? `Search Results for "${cleanQuery}" | Palghar Khabar` : 'Search News | Palghar Khabar',
    description: `Search results and factual news reports for ${cleanQuery || 'topics'}.`,
    robots: 'noindex, follow', // Search pages noindex by default
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const { q, page: pageStr } = await searchParams;
  const query = (q || '').trim();
  const page = parseInt(pageStr || '1', 10) || 1;

  // XSS & Input Sanitization
  const safeQuery = query.replace(/[<>"']/g, '');

  const result = safeQuery
    ? await getPublicSearchResults(safeQuery, page, 12)
    : { articles: [], totalCount: 0, page: 1, pageSize: 12, totalPages: 1 };

  return (
    <div className="space-y-8 font-sans max-w-5xl mx-auto">
      {/* Search Header */}
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <SearchIcon className="w-5 h-5 text-brand-400" />
          <span className="text-xs uppercase tracking-widest text-slate-400 font-bold">Search News Database</span>
        </div>

        <form action="/search" method="GET" className="flex items-center gap-3">
          <input
            type="text"
            name="q"
            defaultValue={safeQuery}
            placeholder="Search headlines, topics, tags..."
            className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-xl p-3.5 focus:border-brand-500 focus:outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow shrink-0"
          >
            Search
          </button>
        </form>

        {safeQuery && (
          <p className="text-xs text-slate-400 font-mono">
            Found {result.totalCount} result(s) for &quot;<span className="text-white font-semibold">{safeQuery}</span>&quot;
          </p>
        )}
      </div>

      {/* Results List */}
      {!safeQuery ? (
        <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="font-bold text-white text-sm">Enter a search term above</p>
          <p className="mt-1">Search through all published articles, headlines, categories, and tags.</p>
        </div>
      ) : result.articles.length === 0 ? (
        <div className="p-12 text-center text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <p className="font-bold text-white text-sm">No stories found matching &quot;{safeQuery}&quot;</p>
          <p>Try searching for different keywords or explore our news categories.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-4">
            {result.articles.map((art) => (
              <HorizontalNewsCard key={art.id} article={art} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between text-xs text-slate-400 pt-6">
              <span>Page {result.page} of {result.totalPages} ({result.totalCount} results)</span>
              <div className="flex items-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(safeQuery)}&page=${page - 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Link>
                )}
                {page < result.totalPages && (
                  <Link
                    href={`/search?q=${encodeURIComponent(safeQuery)}&page=${page + 1}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
