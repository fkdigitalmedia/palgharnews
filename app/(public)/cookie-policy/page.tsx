import React from 'react';
import { Cookie, ShieldCheck } from 'lucide-react';

export default function CookiePolicyPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <Cookie className="w-4 h-4" /> Transparency Disclosure
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Cookie Policy</h1>
        <p className="text-xs text-slate-400">Last updated: August 2026</p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed bg-slate-900 border border-slate-800 p-8 rounded-3xl">
        <h2 className="text-xl font-bold font-serif text-white">1. Introduction</h2>
        <p>
          Palghar Khabar uses essential cookies and local storage technology to deliver a seamless news browsing experience, maintain user session security, and remember reader preferences.
        </p>

        <h2 className="text-xl font-bold font-serif text-white">2. What Cookies We Use</h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li><strong>Essential Cookies:</strong> Necessary for site navigation, security verification, and administrative login sessions.</li>
          <li><strong>Preference Cookies:</strong> Store reader settings such as theme preferences and font sizing.</li>
          <li><strong>Analytics Cookies:</strong> Anonymous aggregate traffic metrics used strictly for system health monitoring and performance optimization.</li>
        </ul>

        <h2 className="text-xl font-bold font-serif text-white">3. Managing Your Cookie Preferences</h2>
        <p>
          You can disable non-essential cookies at any time through your browser settings. Note that disabling essential cookies may impact certain site functions like user login or search filtering.
        </p>
      </div>
    </div>
  );
}
