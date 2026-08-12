'use client';

import React from 'react';
import Link from 'next/link';
import { Zap, ChevronRight } from 'lucide-react';
import { Article } from '@/lib/types';

interface BreakingTickerProps {
  articles: Article[];
}

export function BreakingTicker({ articles }: BreakingTickerProps) {
  if (!articles || articles.length === 0) return null;

  return (
    <div className="bg-red-950/80 border-y border-red-800/60 text-red-100 py-2.5 px-4 text-xs font-sans">
      <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-hidden">
        <div className="flex items-center gap-1.5 bg-red-600 text-white font-bold uppercase tracking-wider px-2.5 py-1 rounded text-[11px] shrink-0 animate-pulse">
          <Zap className="w-3.5 h-3.5" />
          <span>BREAKING NEWS</span>
        </div>
        <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-6 whitespace-nowrap">
          {articles.map((art) => (
            <Link
              key={art.id}
              href={`/news/${art.slug}`}
              className="hover:underline text-red-100/90 hover:text-white flex items-center gap-2 transition-colors"
            >
              <span className="font-semibold text-white">{art.title}</span>
              <ChevronRight className="w-3 h-3 opacity-60" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
