import React from 'react';
import { ShieldAlert, CheckCircle } from 'lucide-react';

export default function EditorialPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <ShieldAlert className="w-4 h-4" /> Journalistic Ethics
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Editorial & AI Standards Policy</h1>
        <p className="text-slate-400 text-xs">Last Updated: August 2026</p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed">
        <h2 className="text-xl font-bold font-serif text-white">1. Core Fact Extraction & Non-Fabrication</h2>
        <p>
          At Palghar Khabar, AI algorithms assist strictly with information extraction, categorization, and draft formatting. We do NOT permit AI systems to invent names, dates, quotes, statistics, or events.
        </p>

        <h2 className="text-xl font-bold font-serif text-white">2. Mandatory Source Attribution</h2>
        <p>
          Every story derived from third-party wire services or primary press releases displays explicit, prominent source attribution. We never present external reporting as our own original primary reporting without clear credit.
        </p>

        <h2 className="text-xl font-bold font-serif text-white">3. Human Review Queue</h2>
        <p>
          Automated publishing is disabled by default across all sources. Every AI draft must pass through our admin review queue for human editor verification, title accuracy checks, and compliance approval.
        </p>
      </div>
    </div>
  );
}
