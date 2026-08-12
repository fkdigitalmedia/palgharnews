'use client';

import React, { useEffect, useState } from 'react';
import { Users, Plus, Edit, Trash2, Shield, Mail, CheckCircle2 } from 'lucide-react';
import { getAuthors, saveAuthor, deleteAuthor } from '@/lib/db/supabase';
import { Author } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export default function AuthorsManagementPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Partial<Author>>({
    name: '',
    slug: '',
    email: '',
    bio: '',
    avatar_url: '',
    role: 'author',
    is_active: true,
  });

  const reloadData = async () => {
    setLoading(true);
    const data = await getAuthors();
    setAuthors(data);
    setLoading(false);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAuthor.name || !editingAuthor.email) return;

    await saveAuthor(editingAuthor);
    setShowModal(false);
    setEditingAuthor({ name: '', slug: '', email: '', bio: '', avatar_url: '', role: 'author', is_active: true });
    reloadData();
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Delete author "${name}"?`)) {
      await deleteAuthor(id);
      reloadData();
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-400" /> Newsroom Author Management
          </h1>
          <p className="text-xs text-slate-400">
            Create staff profiles, assign editorial roles, and manage article attributions.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingAuthor({ name: '', slug: '', email: '', bio: '', avatar_url: '', role: 'author', is_active: true });
            setShowModal(true);
          }}
          className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Author
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {authors.map((auth) => (
          <Card key={auth.id} className="p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={auth.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'}
                  alt={auth.name}
                  className="w-12 h-12 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h3 className="font-bold text-white text-sm">{auth.name}</h3>
                  <span className="px-2 py-0.5 rounded bg-brand-950 text-brand-300 font-semibold text-[10px] uppercase">
                    {auth.role}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingAuthor(auth);
                    setShowModal(true);
                  }}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(auth.id, auth.name)}
                  className="p-1.5 rounded bg-rose-950 border border-rose-900 text-rose-300 hover:bg-rose-900"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-slate-400 leading-relaxed line-clamp-2">{auth.bio || 'No bio provided.'}</p>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-600" /> Private Email (Internal)
              </span>
              <span className={auth.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                {auth.is_active ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* CREATE / EDIT AUTHOR MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="p-6 max-w-lg w-full space-y-4 text-xs">
            <h3 className="font-bold text-white text-base">{editingAuthor.id ? 'Edit Author' : 'Create New Author'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingAuthor.name || ''}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Private Email</label>
                  <input
                    type="email"
                    required
                    value={editingAuthor.email || ''}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-400 mb-1">Bio / Author Description</label>
                <textarea
                  rows={3}
                  value={editingAuthor.bio || ''}
                  onChange={(e) => setEditingAuthor({ ...editingAuthor, bio: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Avatar Image URL</label>
                  <input
                    type="text"
                    value={editingAuthor.avatar_url || ''}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, avatar_url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Role</label>
                  <select
                    value={editingAuthor.role || 'author'}
                    onChange={(e: any) => setEditingAuthor({ ...editingAuthor, role: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  >
                    <option value="author">Author</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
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
                  Save Author
                </button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
