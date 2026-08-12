'use client';

import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, CheckCircle2, XCircle, AlertTriangle, Save, X } from 'lucide-react';
import { getAdCreatives, saveAdCreative, getAdCampaigns } from '@/lib/db/monetizationStore';
import { AdCreative, AdCampaign } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AdCreativesPage() {
  const [creatives, setCreatives] = useState<AdCreative[]>([]);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingCrt, setEditingCrt] = useState<Partial<AdCreative> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [crtData, campData] = await Promise.all([
          getAdCreatives(),
          getAdCampaigns(),
        ]);
        setCreatives(crtData);
        setCampaigns(campData);
      } catch (err) {
        console.error('Failed to load ad creatives:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCrt) return;
    setErrorMsg('');

    const res = await saveAdCreative(editingCrt);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to save creative.');
      return;
    }

    if (res.creative) {
      setCreatives((prev) => [res.creative!, ...prev]);
    }
    setEditingCrt(null);
  };

  const handleApproveStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const match = creatives.find((c) => c.id === id);
    if (match) {
      const res = await saveAdCreative({ ...match, status });
      if (res.creative) {
        setCreatives((prev) => prev.map((c) => (c.id === id ? res.creative! : c)));
      }
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading ad creatives...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Direct Ad Creatives & Review Hub</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 7, 8 & 40: Human editorial approval required before activation. Destination URL protocol sanitization.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingCrt({
              name: '',
              campaign_id: campaigns[0]?.id || '',
              creative_type: 'IMAGE',
              destination_url: 'https://',
              status: 'PENDING_REVIEW',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Creative</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Creative Name</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Destination URL</th>
                <th className="px-4 py-4">Approval Status</th>
                <th className="px-6 py-4 text-right">Human Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {creatives.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {c.name}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {c.creative_type}
                  </td>
                  <td className="px-4 py-4 text-amber-400 max-w-xs line-clamp-1">
                    {c.destination_url}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      c.status === 'APPROVED'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : c.status === 'REJECTED'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleApproveStatus(c.id, 'APPROVED')}
                      className="px-3 py-1 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-[10px]"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleApproveStatus(c.id, 'REJECTED')}
                      className="px-3 py-1 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-[10px]"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingCrt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Create Direct Ad Creative</h3>
              <button
                type="button"
                onClick={() => setEditingCrt(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Creative Name *</label>
                <input
                  type="text"
                  value={editingCrt.name || ''}
                  onChange={(e) => setEditingCrt({ ...editingCrt, name: e.target.value })}
                  placeholder="e.g. Vadhavan Port Display Banner"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-300">Destination URL * (HTTPS Safe Check)</label>
                <input
                  type="text"
                  value={editingCrt.destination_url || ''}
                  onChange={(e) => setEditingCrt({ ...editingCrt, destination_url: e.target.value })}
                  placeholder="https://advertiser-website.com"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-amber-400 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingCrt(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Creative</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
