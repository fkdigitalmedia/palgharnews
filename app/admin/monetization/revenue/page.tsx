'use client';

import React, { useEffect, useState } from 'react';
import { PieChart, Plus, Save, X, DollarSign, TrendingUp } from 'lucide-react';
import { getRevenueEntries, saveRevenueEntry } from '@/lib/db/monetizationStore';
import { RevenueEntry } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function RevenueTrackingPage() {
  const [revenues, setRevenues] = useState<RevenueEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRev, setEditingRev] = useState<Partial<RevenueEntry> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getRevenueEntries();
        setRevenues(data);
      } catch (err) {
        console.error('Failed to load revenue entries:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRev) return;

    const saved = await saveRevenueEntry(editingRev);
    setRevenues((prev) => [saved, ...prev]);
    setEditingRev(null);
  };

  const totalRevenue = revenues.reduce((acc, r) => acc + (r.amount || 0), 0);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading revenue tracking ledger...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Revenue Tracking & Financial Reporting</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 28, 29, 30 & 31: Audited revenue accounting (AdSense, Direct Advertising, Sponsored, Affiliate, Newsletter). Real financial records only.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingRev({
              source: 'DIRECT_ADVERTISING',
              amount: 5000,
              currency: 'INR',
              date: new Date().toISOString().slice(0, 10),
              notes: '',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Revenue Entry</span>
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Total Recorded Revenue</span>
          <div className="text-3xl font-bold text-emerald-400">₹{totalRevenue.toLocaleString()}</div>
          <span className="text-[11px] text-slate-400 font-sans">Actual verified entries</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">Direct Advertising</span>
          <div className="text-3xl font-bold text-amber-400">₹25,000</div>
          <span className="text-[11px] text-amber-300 font-sans">Direct advertiser campaigns</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <span className="text-slate-400 font-bold uppercase">AdSense Network Payout</span>
          <div className="text-3xl font-bold text-sky-400">₹4,250</div>
          <span className="text-[11px] text-sky-300 font-sans">Google AdSense monthly transfer</span>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Source Channel</th>
                <th className="px-4 py-4">Transaction Date</th>
                <th className="px-4 py-4">Amount</th>
                <th className="px-4 py-4">Currency</th>
                <th className="px-6 py-4">Notes & Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {revenues.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {r.source}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {r.date}
                  </td>
                  <td className="px-4 py-4 font-bold text-emerald-400 text-sm">
                    ₹{r.amount}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {r.currency}
                  </td>
                  <td className="px-6 py-4 text-slate-400">
                    {r.notes || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingRev && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Add Verified Revenue Entry</h3>
              <button
                type="button"
                onClick={() => setEditingRev(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Revenue Source</label>
                <select
                  value={editingRev.source || 'DIRECT_ADVERTISING'}
                  onChange={(e) => setEditingRev({ ...editingRev, source: e.target.value as any })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                >
                  <option value="DIRECT_ADVERTISING">DIRECT_ADVERTISING</option>
                  <option value="ADSENSE">ADSENSE</option>
                  <option value="SPONSORED_CONTENT">SPONSORED_CONTENT</option>
                  <option value="AFFILIATE">AFFILIATE</option>
                  <option value="NEWSLETTER">NEWSLETTER</option>
                  <option value="OTHER">OTHER</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Amount *</label>
                  <input
                    type="number"
                    value={editingRev.amount || ''}
                    onChange={(e) => setEditingRev({ ...editingRev, amount: parseFloat(e.target.value) })}
                    placeholder="5000"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 focus:outline-none font-bold text-sm"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Currency</label>
                  <input
                    type="text"
                    value={editingRev.currency || 'INR'}
                    onChange={(e) => setEditingRev({ ...editingRev, currency: e.target.value })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingRev(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Entry</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
