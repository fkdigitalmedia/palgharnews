'use client';

import React, { useEffect, useState } from 'react';
import { Tag as TagIcon, Plus, Edit, Trash2, Merge, Search } from 'lucide-react';
import { getTags, saveTag, deleteTag, mergeTags, getAllArticlesAdmin } from '@/lib/db/supabase';
import { Tag, Article } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export default function TagManagementPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Form modal
  const [showModal, setShowModal] = useState(false);
  const [editingTag, setEditingTag] = useState<Partial<Tag>>({ name: '', slug: '' });

  // Merge modal
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [sourceTagId, setSourceTagId] = useState('');
  const [targetTagId, setTargetTagId] = useState('');

  const reloadData = async () => {
    setLoading(true);
    const [tgs, arts] = await Promise.all([getTags(), getAllArticlesAdmin()]);
    setTags(tgs);
    setArticles(arts);
    setLoading(false);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTag.name) return;

    await saveTag(editingTag);
    setShowModal(false);
    setEditingTag({ name: '', slug: '' });
    reloadData();
  };

  const handleMergeSubmit = async () => {
    if (!sourceTagId || !targetTagId || sourceTagId === targetTagId) {
      alert('Please select two distinct tags to merge.');
      return;
    }

    const res = await mergeTags(sourceTagId, targetTagId);
    alert(`Successfully merged tags! ${res.updatedArticles} article(s) updated.`);
    setShowMergeModal(false);
    setSourceTagId('');
    setTargetTagId('');
    reloadData();
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Delete tag "${name}"?`)) {
      await deleteTag(id);
      reloadData();
    }
  };

  const filteredTags = tags.filter(
    (t) => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <TagIcon className="w-6 h-6 text-brand-400" /> Tag Management & Consolidation
          </h1>
          <p className="text-xs text-slate-400">
            Manage newsroom tags, enforce normalized capitalization, and merge duplicate tags safely.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowMergeModal(true)}
            className="px-4 py-2 rounded-xl bg-purple-950 border border-purple-800 text-purple-200 hover:bg-purple-900 font-bold text-xs shadow flex items-center gap-2"
          >
            <Merge className="w-4 h-4 text-purple-400" /> Merge Tags
          </button>
          <button
            onClick={() => {
              setEditingTag({ name: '', slug: '' });
              setShowModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Tag
          </button>
        </div>
      </div>

      <Card className="p-4 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm text-xs">
          <input
            type="text"
            placeholder="Search tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-3 pr-8 text-white focus:border-brand-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5" />
        </div>
        <span className="text-xs text-slate-400">Total Tags: {filteredTags.length}</span>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredTags.map((tag) => {
          const usageCount = articles.filter((a) => a.tags?.includes(tag.name)).length;
          return (
            <Card key={tag.id} className="p-4 flex items-center justify-between text-xs hover:border-slate-700 transition-colors">
              <div>
                <span className="font-bold text-white text-sm">#{tag.name}</span>
                <p className="text-[11px] text-slate-500 font-mono">{tag.slug}</p>
                <p className="text-[10px] text-brand-400 mt-1">{usageCount} Article(s)</p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingTag(tag);
                    setShowModal(true);
                  }}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(tag.id, tag.name)}
                  className="p-1.5 rounded bg-rose-950 border border-rose-900 text-rose-300 hover:bg-rose-900"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* CREATE / EDIT TAG MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-white text-base">{editingTag.id ? 'Edit Tag' : 'Create New Tag'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-400 mb-1">Tag Name</label>
                <input
                  type="text"
                  required
                  value={editingTag.name || ''}
                  onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                  placeholder="e.g. Artificial Intelligence"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-brand-600 text-white font-bold">
                  Save Tag
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* MERGE TAGS MODAL */}
      {showMergeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-purple-300 text-base flex items-center gap-2">
              <Merge className="w-5 h-5 text-purple-400" /> Merge Tags
            </h3>
            <p className="text-slate-300">
              Select the source tag to merge into a target tag. All article associations will be safely migrated and the old tag will be deleted.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-rose-400 mb-1">Source Tag (Old Tag to Delete)</label>
                <select
                  value={sourceTagId}
                  onChange={(e) => setSourceTagId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="">Select Old Tag</option>
                  {tags.map((t) => (
                    <option key={t.id} value={t.id}>
                      #{t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-emerald-400 mb-1">Target Tag (New Tag to Retain)</label>
                <select
                  value={targetTagId}
                  onChange={(e) => setTargetTagId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="">Select Target Tag</option>
                  {tags
                    .filter((t) => t.id !== sourceTagId)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        #{t.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowMergeModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleMergeSubmit}
                className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold"
              >
                Execute Merge
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
