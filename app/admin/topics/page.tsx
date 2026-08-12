'use client';

import React, { useEffect, useState } from 'react';
import { FolderTree, Plus, Edit2, ShieldAlert, CheckCircle2, Save, X } from 'lucide-react';
import { getTopics, saveTopic, MINIMUM_TOPIC_ARTICLE_THRESHOLD } from '@/lib/db/growthStore';
import { Topic } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function TopicManagementPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingTopic, setEditingTopic] = useState<Partial<Topic> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getTopics();
        setTopics(data);
      } catch (err) {
        console.error('Failed to load topics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopic) return;
    try {
      const saved = await saveTopic(editingTopic);
      setTopics((prev) => {
        const idx = prev.findIndex((t) => t.id === saved.id);
        if (idx !== -1) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [...prev, saved];
      });
      setEditingTopic(null);
    } catch (err) {
      console.error('Failed to save topic:', err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading topic management...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Topical Authority Management</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 2 & 6: Create topic hubs. Requires a minimum threshold of {MINIMUM_TOPIC_ARTICLE_THRESHOLD} articles to enable search indexing.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingTopic({
              name: '',
              slug: '',
              description: '',
              seo_title: '',
              seo_description: '',
              is_active: true,
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Topic</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Topic Name</th>
                <th className="px-4 py-4">Slug</th>
                <th className="px-4 py-4">Articles Count</th>
                <th className="px-4 py-4">Indexable Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {topics.map((t) => {
                const count = t.article_count || 0;
                const isIndexable = count >= MINIMUM_TOPIC_ARTICLE_THRESHOLD;

                return (
                  <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">
                      {t.name}
                    </td>
                    <td className="px-4 py-4 text-emerald-400">
                      /{t.slug}
                    </td>
                    <td className="px-4 py-4 font-bold text-amber-400">
                      {count} Articles
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isIndexable
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          : 'bg-rose-950 text-rose-300 border-rose-800'
                      }`}>
                        {isIndexable ? 'INDEXABLE (INDEX, FOLLOW)' : 'THIN PAGE (NOINDEX)'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setEditingTopic(t)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">
                {editingTopic.id ? 'Edit Topic' : 'Create Topic'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTopic(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Topic Name</label>
                <input
                  type="text"
                  value={editingTopic.name || ''}
                  onChange={(e) => setEditingTopic({ ...editingTopic, name: e.target.value })}
                  placeholder="e.g. Indian Politics"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">URL Slug</label>
                <input
                  type="text"
                  value={editingTopic.slug || ''}
                  onChange={(e) => setEditingTopic({ ...editingTopic, slug: e.target.value })}
                  placeholder="e.g. indian-politics"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 focus:outline-none font-mono"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Topic Description</label>
                <textarea
                  rows={3}
                  value={editingTopic.description || ''}
                  onChange={(e) => setEditingTopic({ ...editingTopic, description: e.target.value })}
                  placeholder="Editorial scope of this topic hub..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingTopic(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Topic</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
