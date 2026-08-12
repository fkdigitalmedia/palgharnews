'use client';

import React, { useEffect, useState } from 'react';
import { ToggleLeft, ToggleRight, CheckCircle2, Sliders } from 'lucide-react';
import { getFeatureFlags, toggleFeatureFlag } from '@/lib/db/scalingStore';
import { FeatureFlag } from '@/lib/types';

export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [msg, setMsg] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getFeatureFlags();
        setFlags(data);
      } catch (err) {
        console.error('Failed to load feature flags:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggle = async (key: string, current: boolean) => {
    const updated = await toggleFeatureFlag(key, !current);
    if (updated) {
      setFlags((prev) => prev.map((f) => (f.flag_key === key ? updated : f)));
      setMsg(`Feature flag "${key}" set to ${!current ? 'ENABLED' : 'DISABLED'}.`);
      setTimeout(() => setMsg(''), 4000);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400 font-mono text-xs">
        Loading Feature Flags...
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-brand-400" />
            <h2 className="text-xl font-serif font-bold text-white">System Feature Flags Engine</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 54: Control system sub-modules dynamically without code deployments.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
        {flags.map((flag) => (
          <div key={flag.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white font-sans text-base">{flag.name}</span>
                <button
                  onClick={() => handleToggle(flag.flag_key, flag.is_enabled)}
                  className="transition-transform active:scale-95"
                >
                  {flag.is_enabled ? (
                    <ToggleRight className="w-8 h-8 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-600" />
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-400 font-serif leading-relaxed">
                {flag.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
              <span>Key: {flag.flag_key}</span>
              <span className={`font-bold ${flag.is_enabled ? 'text-emerald-400' : 'text-slate-500'}`}>
                {flag.is_enabled ? 'ACTIVE' : 'DISABLED'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
