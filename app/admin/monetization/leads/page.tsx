'use client';

import React, { useEffect, useState } from 'react';
import { Inbox, CheckCircle2, ShieldCheck, Mail, Building } from 'lucide-react';
import { getAdvertiserLeads } from '@/lib/db/monetizationStore';
import { AdvertiserLead } from '@/lib/types';

export default function AdvertiserLeadsPage() {
  const [leads, setLeads] = useState<AdvertiserLead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getAdvertiserLeads();
        setLeads(data);
      } catch (err) {
        console.error('Failed to load advertiser leads:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading advertiser leads...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Inbox className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Advertiser Inquiries & Leads</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 35: Inquiries submitted through public `/advertise` page. Protected administrative access only.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Contact Name</th>
                <th className="px-4 py-4">Company</th>
                <th className="px-4 py-4">Email</th>
                <th className="px-4 py-4">Placement Interest</th>
                <th className="px-6 py-4">Message / Requirements</th>
                <th className="px-4 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {leads.map((l) => (
                <tr key={l.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {l.name}
                  </td>
                  <td className="px-4 py-4 text-amber-400 font-bold">
                    {l.company}
                  </td>
                  <td className="px-4 py-4 text-sky-400">
                    {l.email}
                  </td>
                  <td className="px-4 py-4 text-slate-300">
                    {l.placement_interest || 'General'}
                  </td>
                  <td className="px-6 py-4 text-slate-400 max-w-xs line-clamp-2">
                    {l.message || 'N/A'}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                      {l.status}
                    </span>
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
