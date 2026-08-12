'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Rss, ArrowLeft, RefreshCw, Play, Edit, CheckCircle2, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';
import { getSources, getAllArticlesAdmin } from '@/lib/db/supabase';
import { Source, Article } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface Props {
  params: Promise<{ id: string }>;
}

export default function SourceDetailPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [source, setSource] = useState<Source | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    Promise.all([getSources(), getAllArticlesAdmin()]).then(([srcs, arts]) => {
      const found = srcs.find((s) => s.id === id);
      if (found) {
        setSource(found);
        setArticles(arts.filter((a) => a.source_id === id));
      }
    });
  }, [id]);

  const handleTestFeed = async () => {
    if (!source) return;
    setTesting(true);
    try {
      const res = await fetch('/api/feed/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: source.rss_url || source.website_url, source_type: source.source_type }),
      });
      const json = await res.json();
      if (json.success) {
        alert(`Feed Test Succeeded!\nParsed ${json.itemCount} items from "${source.name}".`);
      } else {
        alert(`Feed Test Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`Test error: ${err.message}`);
    } finally {
      setTesting(false);
    }
  };

  const handleManualFetch = async () => {
    if (!source) return;
    setTesting(true);
    try {
      const res = await fetch('/api/feed/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_id: source.id }),
      });
      const json = await res.json();
      if (json.success) {
        alert(`Fetch Succeeded!\nImported: ${json.summary.imported} | Duplicates: ${json.summary.duplicates}`);
      } else {
        alert(`Fetch Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`Fetch error: ${err.message}`);
    } finally {
      setTesting(false);
    }
  };

  if (!source) return <div className="p-8 text-xs text-slate-400">Loading source details...</div>;

  const health = (source as any).health_status || 'HEALTHY';
  const lastSuccess = source.last_fetched_at ? new Date(source.last_fetched_at).toLocaleString() : 'Never';

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Sources
        </button>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleTestFeed} isLoading={testing}>
            Test Feed
          </Button>
          <Button variant="primary" size="sm" onClick={handleManualFetch} isLoading={testing}>
            <Play className="w-3.5 h-3.5 mr-1" /> Fetch Now
          </Button>
          <Link href={`/admin/sources/${source.id}/edit`}>
            <Button variant="secondary" size="sm">
              <Edit className="w-3.5 h-3.5 mr-1" /> Edit Source
            </Button>
          </Link>
        </div>
      </div>

      {/* Header Info */}
      <Card className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-serif text-white">{source.name}</h1>
              <Badge variant={source.is_active ? 'success' : 'neutral'}>
                {source.is_active ? 'ACTIVE' : 'DISABLED'}
              </Badge>
              <Badge variant={health === 'HEALTHY' ? 'success' : 'danger'}>
                HEALTH: {health}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">{source.rss_url || source.website_url}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800">
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">Total Articles</span>
            <span className="text-base font-bold text-white font-mono">{articles.length}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">Fetch Interval</span>
            <span className="text-base font-bold text-white font-mono">{source.fetch_interval_minutes}m</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">Last Success</span>
            <span className="text-xs font-semibold text-emerald-400">{lastSuccess}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase block">Attribution</span>
            <span className="text-xs text-slate-300 line-clamp-1">{source.attribution_text}</span>
          </div>
        </div>
      </Card>

      {/* Imported Articles List */}
      <Card className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center justify-between">
          <span>Recent Imported Feed Articles ({articles.length})</span>
        </h3>

        {articles.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">No articles imported from this channel yet.</p>
        ) : (
          <div className="divide-y divide-slate-800 text-xs">
            {articles.slice(0, 5).map((art) => (
              <div key={art.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <Link href={`/admin/articles/${art.id}`} className="font-bold text-white hover:text-brand-300">
                    {art.title}
                  </Link>
                  <span className="text-[11px] text-slate-400 block font-mono mt-0.5">{art.source_url}</span>
                </div>
                <Badge variant={art.duplicate_status === 'UNIQUE' ? 'success' : 'warning'}>
                  {art.duplicate_status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
