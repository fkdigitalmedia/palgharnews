'use client';

import React, { useEffect, useState } from 'react';
import { FileCheck, Plus, Save, X } from 'lucide-react';
import { getArticleCorrections, saveArticleCorrection } from '@/lib/db/aiNewsroomStore';
import { getPublishedArticles } from '@/lib/db/supabase';
import { ArticleCorrection, Article } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function ArticleCorrectionsPage() {
  const [corrections, setCorrections] = useState<ArticleCorrection[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingCor, setEditingCor] = useState<Partial<ArticleCorrection> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [corData, artData] = await Promise.all([
          getArticleCorrections(),
          getPublishedArticles(),
        ]);
        setCorrections(corData);
        setArticles(artData);
      } catch (err) {
        console.error('Failed to load article corrections:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCor) return;

    const art = articles.find((a) => a.id === editingCor.article_id);
    const payload = {
      ...editingCor,
      article_title: art?.title || 'Article Title',
    };

    const saved = await saveArticleCorrection(payload);
    setCorrections((prev) => [saved, ...prev]);
    setEditingCor(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading article corrections ledger...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Editorial Correction History</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 23: Transparent correction workflow. Materially updated articles display explicit correction notes without silent rewrites.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingCor({
              article_id: articles[0]?.id || '',
              reason: 'Factual Clarification',
              description: '',
              created_by: 'Senior Editor',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Correction Note</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Target Article</th>
                <th className="px-4 py-4">Correction Reason</th>
                <th className="px-6 py-4">Correction Note Details</th>
                <th className="px-4 py-4">Editor</th>
                <th className="px-6 py-4 text-right">Published Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {corrections.map((cor) => (
                <tr key={cor.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white max-w-xs line-clamp-1">
                    {cor.article_title || cor.article_id}
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {cor.reason}
                  </td>
                  <td className="px-6 py-4 text-slate-300 max-w-sm line-clamp-2">
                    {cor.description}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {cor.created_by}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-[11px]">
                    {new Date(cor.published_at || '').toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingCor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Add Correction Note</h3>
              <button
                type="button"
                onClick={() => setEditingCor(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Select Published Article</label>
                <select
                  value={editingCor.article_id || ''}
                  onChange={(e) => setEditingCor({ ...editingCor, article_id: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                >
                  {articles.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Correction Reason</label>
                <input
                  type="text"
                  value={editingCor.reason || ''}
                  onChange={(e) => setEditingCor({ ...editingCor, reason: e.target.value })}
                  placeholder="e.g. Factual Clarification on Village Count"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Public Correction Text</label>
                <textarea
                  rows={3}
                  value={editingCor.description || ''}
                  onChange={(e) => setEditingCor({ ...editingCor, description: e.target.value })}
                  placeholder="Explain the update clearly..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingCor(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Correction</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
