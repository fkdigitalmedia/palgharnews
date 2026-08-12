'use client';

import React, { useEffect, useState } from 'react';
import { Link2, Plus, Save, X, ExternalLink } from 'lucide-react';
import { getAffiliateLinks, saveAffiliateLink } from '@/lib/db/monetizationStore';
import { AffiliateLink } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AffiliateLinksPage() {
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingAff, setEditingAff] = useState<Partial<AffiliateLink> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getAffiliateLinks();
        setLinks(data);
      } catch (err) {
        console.error('Failed to load affiliate links:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAff) return;

    const saved = await saveAffiliateLink(editingAff);
    setLinks((prev) => [saved, ...prev]);
    setEditingAff(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading affiliate links manager...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Affiliate Link Manager & Tracking</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 21, 22 & 24: Merchant tracking templates, safe `/go/[id]` redirect routes, open-redirect security filters.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingAff({
              merchant: 'Amazon India',
              label: '',
              destination_url: 'https://',
              affiliate_url: 'https://',
              status: 'ACTIVE',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Affiliate Link</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Link Label</th>
                <th className="px-4 py-4">Merchant Network</th>
                <th className="px-4 py-4">Safe Tracking Route</th>
                <th className="px-4 py-4">Recorded Clicks</th>
                <th className="px-4 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {links.map((l) => (
                <tr key={l.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {l.label}
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {l.merchant}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    /go/{l.id}
                  </td>
                  <td className="px-4 py-4 text-emerald-400 font-bold">
                    {l.click_count} Clicks
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {l.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingAff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Create Affiliate Link</h3>
              <button
                type="button"
                onClick={() => setEditingAff(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Link Label *</label>
                <input
                  type="text"
                  value={editingAff.label || ''}
                  onChange={(e) => setEditingAff({ ...editingAff, label: e.target.value })}
                  placeholder="e.g. Essential Monsoon Gear"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Merchant Network</label>
                <input
                  type="text"
                  value={editingAff.merchant || 'Amazon India'}
                  onChange={(e) => setEditingAff({ ...editingAff, merchant: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Affiliate Target URL *</label>
                <input
                  type="text"
                  value={editingAff.affiliate_url || ''}
                  onChange={(e) => setEditingAff({ ...editingAff, affiliate_url: e.target.value })}
                  placeholder="https://amazon.in/dp/...tag=palgharkhabar-21"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingAff(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Link</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
