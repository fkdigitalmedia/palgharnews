'use client';

import React, { useEffect, useState } from 'react';
import { Users, Plus, Edit2, Save, X, Building } from 'lucide-react';
import { getAdvertisers, saveAdvertiser } from '@/lib/db/monetizationStore';
import { Advertiser } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AdvertisersDirectoryPage() {
  const [advertisers, setAdvertisers] = useState<Advertiser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingAdv, setEditingAdv] = useState<Partial<Advertiser> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getAdvertisers();
        setAdvertisers(data);
      } catch (err) {
        console.error('Failed to load advertisers:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdv) return;

    const saved = await saveAdvertiser(editingAdv);
    setAdvertisers((prev) => {
      const idx = prev.findIndex((a) => a.id === saved.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    setEditingAdv(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading advertisers directory...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Direct Advertisers Directory</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 4: Internal advertiser contacts, status tracking (LEAD, ACTIVE, PAUSED, INACTIVE). Contact details protected from public exposure.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingAdv({
              company_name: '',
              contact_name: '',
              email: '',
              website: '',
              status: 'ACTIVE',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Advertiser</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Company Name</th>
                <th className="px-4 py-4">Contact Name</th>
                <th className="px-4 py-4">Email</th>
                <th className="px-4 py-4">Website</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {advertisers.map((adv) => (
                <tr key={adv.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {adv.company_name}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {adv.contact_name || 'N/A'}
                  </td>
                  <td className="px-4 py-4 text-amber-400">
                    {adv.email || 'N/A'}
                  </td>
                  <td className="px-4 py-4 text-sky-400">
                    {adv.website || 'N/A'}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {adv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setEditingAdv(adv)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingAdv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Edit Advertiser Record</h3>
              <button
                type="button"
                onClick={() => setEditingAdv(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Company Name *</label>
                <input
                  type="text"
                  value={editingAdv.company_name || ''}
                  onChange={(e) => setEditingAdv({ ...editingAdv, company_name: e.target.value })}
                  placeholder="e.g. Vadhavan Port Logistics Corp"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Contact Person</label>
                  <input
                    type="text"
                    value={editingAdv.contact_name || ''}
                    onChange={(e) => setEditingAdv({ ...editingAdv, contact_name: e.target.value })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Email Address</label>
                  <input
                    type="email"
                    value={editingAdv.email || ''}
                    onChange={(e) => setEditingAdv({ ...editingAdv, email: e.target.value })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingAdv(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Advertiser</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
