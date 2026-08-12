'use client';

import React from 'react';
import { Info } from 'lucide-react';

interface AffiliateDisclosureProps {
  customText?: string;
  className?: string;
}

export default function AffiliateDisclosure({
  customText,
  className = '',
}: AffiliateDisclosureProps) {
  const disclosure =
    customText ||
    'Affiliate Disclosure: This article may contain affiliate links. We may earn a commission if you make a purchase through them at no additional cost to you.';

  return (
    <div
      className={`p-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] font-sans text-slate-400 flex items-start gap-2 leading-relaxed ${className}`}
    >
      <Info className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
      <span>{disclosure}</span>
    </div>
  );
}
