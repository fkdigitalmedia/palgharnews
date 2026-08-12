'use client';

import React, { useEffect, useState } from 'react';
import { Layers, Plus, Edit2, CheckCircle2, XCircle, Smartphone, Monitor, Save, X, Trash2 } from 'lucide-react';
import { getAdPlacements, saveAdPlacement, deleteAdPlacement } from '@/lib/db/adsenseStore';
import { AdPlacement, PlacementType } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function PlacementManagementPage() {
  const [placements, setPlacements] = useState<AdPlacement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingPlacement, setEditingPlacement] = useState<Partial<AdPlacement> | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const data = await getAdPlacements();
      setPlacements(data);
    } catch (err) {
      console.error('Failed to load ad placements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  const handleToggleEnable = async (placement: AdPlacement) => {
    const updated = await saveAdPlacement({
      ...placement,
      is_enabled: !placement.is_enabled,
    });
    setPlacements((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlacement) return;
    setSaving(true);
    try {
      await saveAdPlacement(editingPlacement);
      await fetchPlacements();
      setEditingPlacement(null);
    } catch (err) {
      console.error('Failed to save placement:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ad placement?')) return;
    await deleteAdPlacement(id);
    await fetchPlacements();
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading ad placements...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-serif font-bold text-white">Ad Placement Manager</h2>
          </div>
          <p className="text-xs text-slate-400">
            Configure manual ad slots, slot IDs, responsive formats, and device targeting controls.
          </p>
        </div>

        <Button
          onClick={() =>
            setEditingPlacement({
              name: '',
              slug: '',
              description: '',
              placement_type: 'RESPONSIVE',
              ad_slot_id: '',
              is_enabled: false,
              show_on_mobile: true,
              show_on_desktop: true,
              priority: placements.length + 1,
            })
          }
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Placement</span>
        </Button>
      </div>

      {/* Placements Table (Section 37) */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Placement</th>
                <th className="px-4 py-4">Slug</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">Slot ID</th>
                <th className="px-4 py-4">Devices</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {placements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No ad placements configured.
                  </td>
                </tr>
              ) : (
                placements.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">{p.name}</div>
                      {p.description && <div className="text-[11px] text-slate-400 line-clamp-1">{p.description}</div>}
                    </td>
                    <td className="px-4 py-4 font-mono text-emerald-400 font-semibold whitespace-nowrap">
                      {p.slug}
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 whitespace-nowrap">
                      {p.placement_type}
                    </td>
                    <td className="px-4 py-4 font-mono whitespace-nowrap">
                      {p.ad_slot_id ? (
                        <span className="text-slate-200 font-bold">{p.ad_slot_id}</span>
                      ) : (
                        <span className="text-amber-400 italic text-[11px]">Not Configured</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-slate-400">
                        <span title="Mobile" className={p.show_on_mobile ? 'text-emerald-400 font-bold' : 'opacity-30'}>
                          <Smartphone className="w-4 h-4 inline" />
                        </span>
                        <span title="Desktop" className={p.show_on_desktop ? 'text-emerald-400 font-bold' : 'opacity-30'}>
                          <Monitor className="w-4 h-4 inline" />
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleEnable(p)}
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold border transition-colors ${
                          p.is_enabled
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {p.is_enabled ? 'ENABLED' : 'DISABLED'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingPlacement(p)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                          title="Edit Placement"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 transition-colors"
                          title="Delete Placement"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Create Placement Modal */}
      {editingPlacement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-serif font-bold text-white">
                {editingPlacement.id ? 'Edit Ad Placement' : 'Create New Ad Placement'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPlacement(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Placement Name</label>
                <input
                  type="text"
                  value={editingPlacement.name || ''}
                  onChange={(e) => setEditingPlacement({ ...editingPlacement, name: e.target.value })}
                  placeholder="e.g. Header Placement"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Slug (Unique Identifier)</label>
                <input
                  type="text"
                  value={editingPlacement.slug || ''}
                  onChange={(e) => setEditingPlacement({ ...editingPlacement, slug: e.target.value.toUpperCase().replace(/\s+/g, '_') })}
                  placeholder="e.g. HEADER"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-mono focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Google AdSense Slot ID</label>
                <input
                  type="text"
                  value={editingPlacement.ad_slot_id || ''}
                  onChange={(e) => setEditingPlacement({ ...editingPlacement, ad_slot_id: e.target.value })}
                  placeholder="e.g. 1234567890"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-slate-300">Placement Format Type</label>
                <select
                  value={editingPlacement.placement_type || 'RESPONSIVE'}
                  onChange={(e) => setEditingPlacement({ ...editingPlacement, placement_type: e.target.value as PlacementType })}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-mono"
                >
                  <option value="RESPONSIVE">RESPONSIVE (Auto-fluid)</option>
                  <option value="DISPLAY">DISPLAY (Fixed Banner)</option>
                  <option value="IN_FEED">IN_FEED (Native Stream)</option>
                </select>
              </div>

              {/* Device Targeting Switches (Section 12) */}
              <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlacement.show_on_mobile ?? true}
                    onChange={(e) => setEditingPlacement({ ...editingPlacement, show_on_mobile: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-slate-200 font-semibold">Show on Mobile</span>
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlacement.show_on_desktop ?? true}
                    onChange={(e) => setEditingPlacement({ ...editingPlacement, show_on_desktop: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-slate-200 font-semibold">Show on Desktop</span>
                </label>
              </div>

              <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPlacement.is_enabled ?? false}
                  onChange={(e) => setEditingPlacement({ ...editingPlacement, is_enabled: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-white font-bold">Enable this Placement</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingPlacement(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700"
              >
                Cancel
              </button>

              <Button type="submit" disabled={saving} className="px-6">
                <Save className="w-4 h-4 mr-2 inline" />
                {saving ? 'Saving...' : 'Save Placement'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
