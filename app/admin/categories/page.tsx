'use client';

import React, { useEffect, useState } from 'react';
import { Layers, Plus, Edit, Trash2, CheckCircle2, XCircle, ArrowUp, ArrowDown } from 'lucide-react';
import { getCategories, saveCategory, deleteCategoryWithReplacement, getAllArticlesAdmin } from '@/lib/db/supabase';
import { Category, Article } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export default function CategoryManagementPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modal state
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Delete Replacement Modal state
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [replacementCategoryId, setReplacementCategoryId] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const reloadData = async () => {
    setLoading(true);
    const [cats, arts] = await Promise.all([getCategories(), getAllArticlesAdmin()]);
    setCategories(cats);
    setArticles(arts);
    setLoading(false);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return;

    const slug = editingCategory.slug || editingCategory.name.toLowerCase().replace(/\s+/g, '-');
    await saveCategory({ ...editingCategory, slug });

    setShowModal(false);
    setEditingCategory(null);
    reloadData();
  };

  const handleDeleteAttempt = (cat: Category) => {
    const count = articles.filter((a) => a.category_id === cat.id).length;
    setDeletingCategory(cat);
    setReplacementCategoryId('');

    if (count > 0) {
      setShowDeleteModal(true);
    } else {
      if (confirm(`Delete category "${cat.name}"?`)) {
        deleteCategoryWithReplacement(cat.id).then(() => reloadData());
      }
    }
  };

  const handleConfirmDeleteWithReplacement = async () => {
    if (!deletingCategory) return;
    const res = await deleteCategoryWithReplacement(deletingCategory.id, replacementCategoryId);
    if (!res.success) {
      alert('Please select a replacement category.');
      return;
    }
    setShowDeleteModal(false);
    setDeletingCategory(null);
    reloadData();
  };

  const handleToggleActive = async (cat: Category) => {
    await saveCategory({ id: cat.id, is_active: !cat.is_active });
    reloadData();
  };

  const handleReorder = async (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === categories.length - 1)) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const itemA = categories[index];
    const itemB = categories[targetIndex];

    await Promise.all([
      saveCategory({ id: itemA.id, display_order: itemB.display_order }),
      saveCategory({ id: itemB.id, display_order: itemA.display_order }),
    ]);

    reloadData();
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-brand-400" /> Category Management
          </h1>
          <p className="text-xs text-slate-400">
            Create, edit, reorder, and safely delete categories with article reassignment protection.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingCategory({ name: '', slug: '', description: '', display_order: categories.length + 1, is_active: true });
            setShowModal(true);
          }}
          className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5">Description</th>
              <th className="p-3.5 text-center">Articles</th>
              <th className="p-3.5 text-center">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {categories.map((cat, idx) => {
              const articleCount = articles.filter((a) => a.category_id === cat.id).length;
              return (
                <tr key={cat.id} className="hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono text-slate-400">
                    <div className="flex items-center gap-1">
                      <span>#{cat.display_order}</span>
                      <button onClick={() => handleReorder(idx, 'up')} disabled={idx === 0} className="p-0.5 hover:text-white disabled:opacity-30">
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button onClick={() => handleReorder(idx, 'down')} disabled={idx === categories.length - 1} className="p-0.5 hover:text-white disabled:opacity-30">
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3.5 font-bold text-white">{cat.name}</td>
                  <td className="p-3.5 font-mono text-brand-400">{cat.slug}</td>
                  <td className="p-3.5 text-slate-400 max-w-xs truncate">{cat.description || '—'}</td>
                  <td className="p-3.5 text-center font-bold text-white">{articleCount}</td>
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => handleToggleActive(cat)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                        cat.is_active ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {cat.is_active ? 'ACTIVE' : 'DISABLED'}
                    </button>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => {
                        setEditingCategory(cat);
                        setShowModal(true);
                      }}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteAttempt(cat)}
                      className="p-1.5 rounded bg-rose-950 border border-rose-800 text-rose-300 hover:bg-rose-900"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* EDIT / CREATE MODAL */}
      {showModal && editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-lg w-full space-y-4 text-xs">
            <h3 className="font-bold text-white text-base">
              {editingCategory.id ? 'Edit Category' : 'Create New Category'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Slug</label>
                <input
                  type="text"
                  value={editingCategory.slug || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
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
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* REPLACEMENT CATEGORY MODAL */}
      {showDeleteModal && deletingCategory && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-rose-300 text-base">Reassign Articles Before Deletion</h3>
            <p className="text-slate-300">
              Category &quot;{deletingCategory.name}&quot; has associated articles. Select a replacement category before deleting.
            </p>

            <div>
              <label className="block font-semibold text-slate-400 mb-1">Replacement Category</label>
              <select
                value={replacementCategoryId}
                onChange={(e) => setReplacementCategoryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              >
                <option value="">Select Replacement</option>
                {categories
                  .filter((c) => c.id !== deletingCategory.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteWithReplacement}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
              >
                Confirm Delete & Reassign
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
