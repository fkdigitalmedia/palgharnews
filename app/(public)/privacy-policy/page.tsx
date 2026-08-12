import React from 'react';
import { Lock } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans py-4">
      <header className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-wider text-xs">
          <Lock className="w-4 h-4" /> Data Protection
        </div>
        <h1 className="text-3xl sm:text-4xl font-black font-serif text-white">Privacy Policy</h1>
        <p className="text-slate-400 text-xs">Effective Date: August 12, 2026</p>
      </header>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm leading-relaxed">
        <p>
          This Privacy Policy outlines how Palghar Khabar collects, uses, and safeguards information when you access our website and services.
        </p>

        <h2 className="text-xl font-bold font-serif text-white">Information We Collect</h2>
        <p>
          We collect standard anonymous analytics data (IP addresses, browser type, referring pages, page view counts) to optimize website performance and user experience.
        </p>

        <h2 className="text-xl font-bold font-serif text-white">Google AdSense & Third-Party Cookies</h2>
        <p>
          Third-party vendors, including Google, use cookies to serve ads based on user visits to this site or other websites. Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the Internet.
        </p>
        <p>
          Users may opt out of personalized advertising by visiting Google’s Ad Settings.
        </p>
      </div>
    </div>
  );
}
