'use client';

import React, { useEffect, useState } from 'react';
import { HardDrive, Trash2, CheckCircle2, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface MediaAsset {
  id: string;
  name: string;
  url: string;
  size_kb: number;
  is_used: boolean;
  uploaded_at: string;
}

export default function MediaCleanupPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([
    {
      id: 'm-1',
      name: 'palghar_bullet_train_hero.jpg',
      url: '/images/news/bullet-train.jpg',
      size_kb: 420,
      is_used: true,
      uploaded_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    },
    {
      id: 'm-2',
      name: 'vapi_highway_construction_draft.png',
      url: '/images/drafts/vapi-hwy.png',
      size_kb: 890,
      is_used: false,
      uploaded_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    },
  ]);
  const [msg, setMsg] = useState<string>('');

  const handleCleanAsset = (id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
    setMsg(`Orphaned media asset purged from storage.`);
    setTimeout(() => setMsg(''), 4000);
  };

  const unusedCount = assets.filter((a) => !a.is_used).length;
  const totalKb = assets.reduce((sum, a) => sum + a.size_kb, 0);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-brand-400" />
            <h2 className="text-xl font-serif font-bold text-white">Media Storage & Cleanup Auditor</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 33: Identify unused image files and broken references before permanent storage deletion.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400 font-bold uppercase">Total Media Assets</span>
          <div className="text-3xl font-bold text-white">{assets.length}</div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400 font-bold uppercase">Storage Footprint</span>
          <div className="text-3xl font-bold text-brand-400">{(totalKb / 1024).toFixed(2)} MB</div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-400 font-bold uppercase">Unused Candidates</span>
          <div className="text-3xl font-bold text-amber-400">{unusedCount}</div>
        </div>
      </div>

      {/* Assets Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Filename</th>
                <th className="px-4 py-4">File Size</th>
                <th className="px-4 py-4">Reference Status</th>
                <th className="px-6 py-4">Upload Date</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-slate-400" />
                    <span>{asset.name}</span>
                  </td>
                  <td className="px-4 py-4 text-slate-400">
                    {asset.size_kb} KB
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      asset.is_used
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {asset.is_used ? 'IN USE' : 'ORPHANED'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-[11px]">
                    {new Date(asset.uploaded_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {!asset.is_used && (
                      <button
                        onClick={() => handleCleanAsset(asset.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold flex items-center gap-1 ml-auto text-[10px]"
                      >
                        <Trash2 className="w-3 h-3" /> Purge Asset
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
