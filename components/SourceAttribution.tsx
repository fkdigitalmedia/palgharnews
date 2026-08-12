import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

interface SourceAttributionProps {
  attributionText: string;
  sourceUrl?: string;
  className?: string;
}

export function SourceAttribution({ attributionText, sourceUrl, className = '' }: SourceAttributionProps) {
  if (!attributionText) return null;

  return (
    <div className={`my-6 p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3 text-sm text-slate-300 shadow-sm ${className}`}>
      <ShieldCheck className="w-5 h-5 text-brand-400 mt-0.5 shrink-0" />
      <div className="flex-1">
        <div className="font-semibold text-slate-200 flex items-center gap-2">
          <span>Source & Editorial Integrity</span>
          <span className="bg-brand-500/10 text-brand-400 text-[10px] px-2 py-0.5 rounded-full font-mono uppercase">Verified Source</span>
        </div>
        <p className="mt-1 text-slate-300 leading-relaxed text-xs">
          {attributionText}
        </p>
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-2 text-xs text-brand-400 hover:text-brand-300 font-medium underline underline-offset-2 transition-colors"
          >
            <span>Visit Original Publisher Report</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}
