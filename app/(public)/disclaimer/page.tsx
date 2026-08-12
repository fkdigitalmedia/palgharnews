import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-xs">
          <AlertTriangle className="w-4 h-4" /> Editorial Disclaimer
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Disclaimer</h1>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed">
        <p>
          The information contained on Palghar Khabar is for general news informational purposes only. While we strive to maintain verified accuracy across all reports, we make no express warranties regarding completeness or suitability.
        </p>
        <p>
          All source attributions link directly to original report publishers for transparency.
        </p>
      </div>
    </div>
  );
}
