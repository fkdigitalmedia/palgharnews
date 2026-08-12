'use client';

import React, { useEffect, useState } from 'react';
import { Award, Plus, Save, X } from 'lucide-react';
import { getSponsoredArticles, saveSponsoredArticle } from '@/lib/db/monetizationStore';
import { getPublishedArticles } from '@/lib/db/supabase';
import { SponsoredArticle, Article } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function SponsoredContentPage() {
  const [sponsored, setSponsored] = useState<SponsoredArticle[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingSpon, setEditingSpon] = useState<Partial<SponsoredArticle> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [sponData, artData] = await Promise.all([
          getSponsoredArticles(),
          getPublishedArticles(),
        ]);
        setSponsored(sponData);
        setArticles(artData);
      } catch (err) {
        console.error('Failed to load sponsored content:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSpon) return;

    const art = articles.find((a) => a.id === editingSpon.article_id);
    const payload = {
      ...editingSpon,
      article_title: art?.title || 'Article Title',
    };

    const saved = await saveSponsoredArticle(payload);
    setSponsored((prev) => [saved, ...prev]);
    setEditingSpon(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading sponsored content manager...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Sponsored Content & Editorial Disclosures</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 16, 17 & 18: Mandatory editorial review, transparent disclosure badges (Sponsored / Advertisement).
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingSpon({
              article_id: articles[0]?.id || '',
              sponsor_name: '',
              sponsorship_label: 'Sponsored Coverage',
              status: 'PUBLISHED',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Tag Sponsored Story</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Article Title</th>
                <th className="px-4 py-4">Sponsor Name</th>
                <th className="px-4 py-4">Disclosure Label</th>
                <th className="px-4 py-4">Start Date</th>
                <th className="px-4 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {sponsored.map((s) => (
                <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white max-w-sm line-clamp-1">
                    {s.article_title || s.article_id}
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {s.sponsor_name}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {s.sponsorship_label}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {new Date(s.start_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingSpon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Tag Sponsored Content</h3>
              <button
                type="button"
                onClick={() => setEditingSpon(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Select Published Article</label>
                <select
                  value={editingSpon.article_id || ''}
                  onChange={(e) => setEditingSpon({ ...editingSpon, article_id: e.target.value })}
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
                <label className="font-bold text-slate-300">Sponsor Name *</label>
                <input
                  type="text"
                  value={editingSpon.sponsor_name || ''}
                  onChange={(e) => setEditingSpon({ ...editingSpon, sponsor_name: e.target.value })}
                  placeholder="e.g. NHSRCL Infrastructure"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingSpon(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Tag</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
