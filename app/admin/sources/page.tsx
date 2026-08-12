'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Rss, Plus, RefreshCw, Trash2, CheckCircle2, AlertTriangle, XCircle, Play, Eye, Edit, ShieldCheck } from 'lucide-react';
import { getSources, deleteSource } from '@/lib/db/supabase';
import { Source } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function SourcesPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [fetchResult, setFetchResult] = useState<{ id: string; msg: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await getSources();
    setSources(data);
    setLoading(false);
  };

  const handleTestFeed = async (source: Source) => {
    setTestingId(source.id);
    try {
      const res = await fetch('/api/feed/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: source.rss_url || source.website_url, source_type: source.source_type }),
      });
      const json = await res.json();
      if (json.success) {
        alert(`Feed Test Succeeded!\nFound ${json.itemCount} items from "${source.name}".\nFirst item: "${json.previewItems[0]?.title}"`);
      } else {
        alert(`Feed Test Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`Test error: ${err.message}`);
    } finally {
      setTestingId(null);
    }
  };

  const handleManualFetch = async (source: Source) => {
    setTestingId(source.id);
    try {
      const res = await fetch('/api/feed/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_id: source.id }),
      });
      const json = await res.json();
      if (json.success) {
        const summary = json.summary;
        setFetchResult({
          id: source.id,
          msg: `Imported: ${summary.imported} | Duplicates: ${summary.duplicates} | Skipped: ${summary.skipped} | Failed: ${summary.failed}`,
        });
        loadData();
      } else {
        alert(`Fetch Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`Fetch error: ${err.message}`);
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this news source channel?')) {
      await deleteSource(id);
      loadData();
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Rss className="w-6 h-6 text-brand-400" /> News Source Management
          </h1>
          <p className="text-xs text-slate-400">
            Configure RSS & Atom channels, execute SSRF-safe feed tests, trigger manual ingestion, and monitor feed health.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin/sources/logs">
            <Button variant="outline" size="sm">
              <Rss className="w-3.5 h-3.5 mr-1" /> View Feed Logs
            </Button>
          </Link>
          <Link href="/admin/sources/new">
            <Button variant="primary" size="sm">
              <Plus className="w-4 h-4 mr-1" /> Add Source Channel
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading news sources...</div>
      ) : sources.length === 0 ? (
        <Card className="text-center py-12 space-y-3">
          <Rss className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No News Sources Configured</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click "Add Source Channel" to register your first RSS or Atom news feed.
          </p>
        </Card>
      ) : (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Source Name</th>
                <th className="p-4">Status</th>
                <th className="p-4">Health</th>
                <th className="p-4">Last Fetch</th>
                <th className="p-4">Interval</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {sources.map((src) => {
                const health = (src as any).health_status || 'HEALTHY';
                const lastFetch = src.last_fetched_at
                  ? new Date(src.last_fetched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : 'Never';

                return (
                  <tr key={src.id} className="hover:bg-slate-800/40">
                    <td className="p-4">
                      <Link href={`/admin/sources/${src.id}`} className="font-bold text-white hover:text-brand-300 transition-colors block text-sm">
                        {src.name}
                      </Link>
                      <span className="text-[11px] text-slate-400 font-mono block">{src.rss_url || src.website_url}</span>
                    </td>
                    <td className="p-4">
                      <Badge variant={src.is_active ? 'success' : 'neutral'}>
                        {src.is_active ? 'ACTIVE' : 'DISABLED'}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={health === 'HEALTHY' ? 'success' : health === 'WARNING' ? 'warning' : 'danger'}>
                        {health}
                      </Badge>
                    </td>
                    <td className="p-4 font-mono text-slate-400">{lastFetch}</td>
                    <td className="p-4 font-mono text-slate-400">{src.fetch_interval_minutes} mins</td>
                    <td className="p-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleTestFeed(src)}
                        disabled={testingId === src.id}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition-colors"
                        title="Test Feed (0 DB Writes)"
                      >
                        Test Feed
                      </button>

                      <button
                        onClick={() => handleManualFetch(src)}
                        disabled={testingId === src.id}
                        className="px-2.5 py-1 rounded bg-brand-600 hover:bg-brand-500 text-white text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" /> Fetch Now
                      </button>

                      <Link href={`/admin/sources/${src.id}`} className="p-1.5 text-slate-400 hover:text-white">
                        <Eye className="w-4 h-4" />
                      </Link>

                      <Link href={`/admin/sources/${src.id}/edit`} className="p-1.5 text-brand-400 hover:text-brand-300">
                        <Edit className="w-4 h-4" />
                      </Link>

                      <button onClick={() => handleDelete(src.id)} className="p-1.5 text-red-400 hover:text-red-300">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {fetchResult && (
            <div className="p-4 bg-brand-950 border-t border-brand-800 text-brand-200 text-xs font-mono font-semibold flex items-center justify-between">
              <span>Manual Fetch Summary: {fetchResult.msg}</span>
              <button onClick={() => setFetchResult(null)} className="text-slate-400 hover:text-white">&times;</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
