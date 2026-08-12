import React from 'react';
import { FileText } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <FileText className="w-4 h-4" /> Legal Terms
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Terms of Service</h1>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed">
        <p>
          By accessing and using Palghar Khabar, you agree to abide by these Terms of Service.
        </p>
        <h2 className="text-xl font-bold font-serif text-white">Intellectual Property</h2>
        <p>
          Original commentary, structural design, branding, and editorial summaries on Palghar Khabar are protected under applicable copyright laws. Third-party press material remains property of their respective publishers and is attributed accordingly.
        </p>
      </div>
    </div>
  );
}
