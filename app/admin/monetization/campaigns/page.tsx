'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, Save, X } from 'lucide-react';
import { getAdCampaigns, saveAdCampaign, getAdvertisers } from '@/lib/db/monetizationStore';
import { AdCampaign, Advertiser } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AdCampaignsPage() {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [advertisers, setAdvertisers] = useState<Advertiser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingCamp, setEditingCamp] = useState<Partial<AdCampaign> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [campData, advData] = await Promise.all([
          getAdCampaigns(),
          getAdvertisers(),
        ]);
        setCampaigns(campData);
        setAdvertisers(advData);
      } catch (err) {
        console.error('Failed to load ad campaigns:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCamp) return;

    const adv = advertisers.find((a) => a.id === editingCamp.advertiser_id);
    const payload = {
      ...editingCamp,
      advertiser_name: adv?.company_name || 'Advertiser',
    };

    const saved = await saveAdCampaign(payload);
    setCampaigns((prev) => [saved, ...prev]);
    setEditingCamp(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading ad campaigns...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Direct Ad Campaigns</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 5 & 6: Campaign reservations, date scoping, pricing models, and budget tracking.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingCamp({
              name: '',
              advertiser_id: advertisers[0]?.id || '',
              budget: 10000,
              pricing_model: 'MONTHLY',
              status: 'ACTIVE',
              start_date: new Date().toISOString(),
              end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Campaign</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Campaign Name</th>
                <th className="px-4 py-4">Advertiser</th>
                <th className="px-4 py-4">Start Date</th>
                <th className="px-4 py-4">End Date</th>
                <th className="px-4 py-4">Budget</th>
                <th className="px-4 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {c.name}
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {c.advertiser_name}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {new Date(c.start_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {new Date(c.end_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 font-bold text-emerald-400">
                    ₹{c.budget}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingCamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Create Ad Campaign</h3>
              <button
                type="button"
                onClick={() => setEditingCamp(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Campaign Name *</label>
                <input
                  type="text"
                  value={editingCamp.name || ''}
                  onChange={(e) => setEditingCamp({ ...editingCamp, name: e.target.value })}
                  placeholder="e.g. Vadhavan Infrastructure Drive 2026"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Select Advertiser</label>
                <select
                  value={editingCamp.advertiser_id || ''}
                  onChange={(e) => setEditingCamp({ ...editingCamp, advertiser_id: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                >
                  {advertisers.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.company_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingCamp(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Campaign</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
