'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Plus, Save, X, CheckCircle2, Clock } from 'lucide-react';
import { getContentIdeas, saveContentIdea, getTopics } from '@/lib/db/growthStore';
import { getCategories } from '@/lib/db/supabase';
import { ContentIdea, Topic, Category } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function ContentCalendarPage() {
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingIdea, setEditingIdea] = useState<Partial<ContentIdea> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [idData, topData, catData] = await Promise.all([
          getContentIdeas(),
          getTopics(),
          getCategories(),
        ]);
        setIdeas(idData);
        setTopics(topData);
        setCategories(catData);
      } catch (err) {
        console.error('Failed to load content calendar:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIdea) return;

    const saved = await saveContentIdea(editingIdea);
    setIdeas((prev) => {
      const idx = prev.findIndex((i) => i.id === saved.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
    setEditingIdea(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading editorial content calendar...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Editorial Content Calendar & Ideas</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 43 & 44: Plan upcoming news stories, deep-dives, and updates ahead of publishing.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingIdea({
              title: '',
              priority: 'MEDIUM',
              status: 'IDEA',
              target_date: new Date().toISOString().slice(0, 10),
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Content Idea</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Story Idea Title</th>
                <th className="px-4 py-4">Target Date</th>
                <th className="px-4 py-4">Priority</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {ideas.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white max-w-sm line-clamp-1">
                    {item.title}
                  </td>
                  <td className="px-4 py-4 text-emerald-400 font-bold">
                    {item.target_date || 'TBD'}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      item.priority === 'HIGH'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {item.priority}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      item.status === 'PUBLISHED'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-sky-950 text-sky-300 border-sky-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 text-[11px]">
                    {new Date(item.created_at || '').toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Create Content Idea</h3>
              <button
                type="button"
                onClick={() => setEditingIdea(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Working Title</label>
                <input
                  type="text"
                  value={editingIdea.title || ''}
                  onChange={(e) => setEditingIdea({ ...editingIdea, title: e.target.value })}
                  placeholder="e.g. Deep Dive into Vadhavan Port Eco-Clearances"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Priority</label>
                  <select
                    value={editingIdea.priority || 'MEDIUM'}
                    onChange={(e) => setEditingIdea({ ...editingIdea, priority: e.target.value as any })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Target Date</label>
                  <input
                    type="date"
                    value={editingIdea.target_date || ''}
                    onChange={(e) => setEditingIdea({ ...editingIdea, target_date: e.target.value })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingIdea(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Idea</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
