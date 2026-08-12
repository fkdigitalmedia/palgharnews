'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layers, Search, Plus, Flame, ArrowRight } from 'lucide-react';
import { getStoryClusters } from '@/lib/db/aiNewsroomStore';
import { StoryCluster } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function StoryClustersListPage() {
  const [clusters, setClusters] = useState<StoryCluster[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getStoryClusters();
        setClusters(data);
      } catch (err) {
        console.error('Failed to load story clusters:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredClusters = clusters.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading story clusters directory...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-400" />
            <h2 className="text-xl font-serif font-bold text-white">Story Clusters Directory</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 3, 4 & 5: Group multi-source coverage into intelligent story clusters.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search story clusters..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
        {filteredClusters.map((c) => (
          <div key={c.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between hover:border-brand-500/50 transition-colors">
            <div className="space-y-2 font-sans">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brand-950 text-brand-300 border border-brand-800">
                  STATUS: {c.status}
                </span>
                {c.is_breaking && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-amber-400" /> BREAKING
                  </span>
                )}
              </div>

              <h3 className="text-lg font-serif font-bold text-white leading-snug">
                {c.title}
              </h3>
              <p className="text-xs text-slate-400 font-serif leading-relaxed line-clamp-2">
                {c.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span>{c.articles_count} Linked Sources</span>
              <Link href={`/admin/ai/stories/${c.id}`} className="text-brand-400 hover:underline flex items-center gap-1 font-bold">
                Inspect Cluster <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
