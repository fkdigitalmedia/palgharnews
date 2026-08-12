'use client';

import React, { useEffect, useState } from 'react';
import { Layers, Plus, Edit2, Save, X } from 'lucide-react';
import { getAdInventory, saveAdInventory } from '@/lib/db/monetizationStore';
import { AdInventory } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function AdInventoryPage() {
  const [inventory, setInventory] = useState<AdInventory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingItem, setEditingItem] = useState<Partial<AdInventory> | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getAdInventory();
        setInventory(data);
      } catch (err) {
        console.error('Failed to load ad inventory:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const saved = await saveAdInventory(editingItem);
    setInventory((prev) => {
      const idx = prev.findIndex((i) => i.id === saved.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    setEditingItem(null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading sellable ad inventory...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Sellable Ad Inventory Placements</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 2 & 3: Define placement slots, dimensions, device scoping, and pricing models (CPM, CPC, MONTHLY, FIXED).
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingItem({
              name: '',
              slug: '',
              placement_type: 'HEADER',
              dimensions: '728x90',
              device: 'ALL',
              base_price: 1000,
              pricing_model: 'CPM',
              status: 'ACTIVE',
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Placement</span>
        </Button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Placement Name</th>
                <th className="px-4 py-4">Slug</th>
                <th className="px-4 py-4">Dimensions</th>
                <th className="px-4 py-4">Device</th>
                <th className="px-4 py-4">Pricing Model</th>
                <th className="px-4 py-4">Base Rate</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {inventory.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {inv.name}
                  </td>
                  <td className="px-4 py-4 text-amber-400">
                    {inv.slug}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {inv.dimensions}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {inv.device}
                  </td>
                  <td className="px-4 py-4 font-bold text-emerald-400">
                    {inv.pricing_model}
                  </td>
                  <td className="px-4 py-4 font-bold text-white">
                    ₹{inv.base_price}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setEditingItem(inv)}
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
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 text-xs font-sans"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">Edit Placement Slot</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 font-mono">
              <div className="space-y-1">
                <label className="font-bold text-slate-300">Placement Name</label>
                <input
                  type="text"
                  value={editingItem.name || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="e.g. Homepage Hero Top Leaderboard"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Dimensions</label>
                  <input
                    type="text"
                    value={editingItem.dimensions || '728x90'}
                    onChange={(e) => setEditingItem({ ...editingItem, dimensions: e.target.value })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Device Scoping</label>
                  <select
                    value={editingItem.device || 'ALL'}
                    onChange={(e) => setEditingItem({ ...editingItem, device: e.target.value as any })}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  >
                    <option value="ALL">ALL DEVICES</option>
                    <option value="DESKTOP">DESKTOP</option>
                    <option value="MOBILE">MOBILE</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <Button type="submit" className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                <span>Save Placement</span>
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
