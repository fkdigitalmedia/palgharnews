import React from 'react';
import { Building2, ShieldCheck, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-4">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <Building2 className="w-4 h-4" /> About Our Publication
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">About Palghar Khabar</h1>
        <p className="text-slate-300 text-sm leading-relaxed">
          Palghar Khabar is a digital news organization dedicated to objective, multi-source factual reporting, real-time news aggregation, and AI-assisted journalism.
        </p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed">
        <h2 className="text-xl font-bold font-serif text-white">Our Editorial Mission</h2>
        <p>
          Founded with a commitment to speed, accuracy, and absolute editorial independence, Palghar Khabar combines advanced multi-source feed ingestion with human editorial oversight. We believe that technology should empower high-integrity journalism, not dilute it.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <ShieldCheck className="w-6 h-6 text-brand-400" />
            <h3 className="font-bold text-white text-base">Multi-Source Verification</h3>
            <p className="text-xs text-slate-400">
              Every story cross-references verified wire services, official government bulletins, and reputable primary press releases.
            </p>
          </div>
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <Award className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-white text-base">Google News Readiness</h3>
            <p className="text-xs text-slate-400">
              Structured metadata, transparent source attribution, and strict editorial accountability guidelines.
            </p>
          </div>
        </div>

        <h2 className="text-xl font-bold font-serif text-white">Ownership & Contact</h2>
        <p>
          Palghar Khabar is owned and operated by Palghar Digital Media Networks. For press inquiries, news tips, or editorial corrections, contact our newsroom at <a href="mailto:editorial@palgharkhabar.com" className="text-brand-400 underline">editorial@palgharkhabar.com</a>.
        </p>
      </div>
    </div>
  );
}
