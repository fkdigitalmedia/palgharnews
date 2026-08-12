'use client';

import React, { useEffect, useState } from 'react';
import { Globe, CheckCircle2, ShieldCheck } from 'lucide-react';
import { getLanguages, updateLanguageStatus } from '@/lib/db/automationStore';
import { Language } from '@/lib/types';

export default function LanguageSettingsPage() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getLanguages();
        setLanguages(data);
      } catch (err) {
        console.error('Failed to load languages:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggleLanguage = async (lang: Language) => {
    if (lang.is_default) return; // Cannot disable default language
    const updated = await updateLanguageStatus(lang.id, !lang.is_enabled);
    setLanguages(updated);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading multilingual language settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-serif font-bold text-white">Multilingual Platform Languages</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 10 & 11: Enable or disable supported target languages for translation and localization.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Language</th>
                <th className="px-4 py-4">Code</th>
                <th className="px-4 py-4">Native Name</th>
                <th className="px-4 py-4">Text Direction</th>
                <th className="px-4 py-4">Default</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {languages.map((lang) => (
                <tr key={lang.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {lang.name}
                  </td>
                  <td className="px-4 py-4 font-bold text-emerald-400">
                    {lang.code}
                  </td>
                  <td className="px-4 py-4 text-slate-200 font-sans text-sm">
                    {lang.native_name}
                  </td>
                  <td className="px-4 py-4 text-sky-400 font-bold">
                    {lang.direction}
                  </td>
                  <td className="px-4 py-4">
                    {lang.is_default ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        DEFAULT
                      </span>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleToggleLanguage(lang)}
                      disabled={lang.is_default}
                      className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold border transition-colors ${
                        lang.is_enabled
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {lang.is_enabled ? 'ENABLED' : 'DISABLED'}
                    </button>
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
