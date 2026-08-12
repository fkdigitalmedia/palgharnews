'use client';

import React from 'react';
import { AdSlot } from './AdSlot';

export function InFeedAdCard() {
  return (
    <div className="p-4 rounded-3xl bg-slate-900/60 border border-slate-800/80 my-4 space-y-2">
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
          Sponsored Announcement
        </span>
        <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
          Advertisement
        </span>
      </div>

      <AdSlot slug="IN_FEED" className="my-0" />
    </div>
  );
}
