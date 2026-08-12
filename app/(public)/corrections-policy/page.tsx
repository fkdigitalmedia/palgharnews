import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function CorrectionsPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <RefreshCw className="w-4 h-4" /> Transparency & Accountability
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Corrections & Retractions Policy</h1>
        <p className="text-slate-400 text-xs">Last Updated: August 2026</p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed">
        <p>
          Palghar Khabar is committed to complete transparency. If a factual error occurs in any published article, we issue prompt corrections.
        </p>

        <h2 className="text-xl font-bold font-serif text-white">How Corrections Are Displayed</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Minor Typographical Errors:</strong> Corrected silently without editorial notice.</li>
          <li><strong>Factual Corrections:</strong> Prominently noted at the bottom of the article detailing the date, exact update, and original error.</li>
          <li><strong>Retractions:</strong> If a story is found to be fundamentally inaccurate, the article is withdrawn with a full explanatory note.</li>
        </ul>

        <h2 className="text-xl font-bold font-serif text-white">Submitting a Correction Request</h2>
        <p>
          If you identify a factual error, please email <a href="mailto:corrections@palgharkhabar.com" className="text-brand-400 underline">corrections@palgharkhabar.com</a> with the story URL and relevant documentation.
        </p>
      </div>
    </div>
  );
}
