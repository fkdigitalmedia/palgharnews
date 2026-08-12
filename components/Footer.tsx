import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Rss, Lock, CheckCircle2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 font-sans text-xs pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* Brand & Editorial Mission */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-black font-serif">
              PK
            </div>
            <span className="text-lg font-black text-white font-serif tracking-tight">
              PALGHAR KHABAR
            </span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Palghar Khabar is an AI-assisted news aggregation and independent publishing platform delivering multi-source factual reporting, breaking news analysis, and deep coverage.
          </p>
          <div className="flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 p-2.5 rounded-lg">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>AdSense & Google News Policy Compliant</span>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Categories</h4>
          <ul className="space-y-2">
            <li><Link href="/category/technology" className="hover:text-white transition-colors">Technology</Link></li>
            <li><Link href="/category/business" className="hover:text-white transition-colors">Business & Economy</Link></li>
            <li><Link href="/category/world" className="hover:text-white transition-colors">World News</Link></li>
            <li><Link href="/category/india" className="hover:text-white transition-colors">India News</Link></li>
            <li><Link href="/category/ai" className="hover:text-white transition-colors">Artificial Intelligence</Link></li>
            <li><Link href="/category/sports" className="hover:text-white transition-colors">Sports</Link></li>
          </ul>
        </div>

        {/* Editorial Compliance & Transparency */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Editorial Integrity</h4>
          <ul className="space-y-2">
            <li><Link href="/editorial-policy" className="hover:text-white transition-colors">Editorial Policy</Link></li>
            <li><Link href="/corrections-policy" className="hover:text-white transition-colors">Corrections & Retractions</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Us & Ownership</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Editorial Board</Link></li>
            <li><Link href="/rss.xml" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 text-amber-400 font-semibold"><Rss className="w-3.5 h-3.5" /> RSS News Feed</Link></li>
            <li><Link href="/sitemap.xml" className="hover:text-white transition-colors">XML Sitemap</Link></li>
          </ul>
        </div>

        {/* Legal & Privacy */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Legal & Trust</h4>
          <ul className="space-y-2">
            <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            <li><Link href="/disclaimer" className="hover:text-white transition-colors">Legal Disclaimer</Link></li>
            <li><Link href="/cookie-policy" className="hover:text-white transition-colors">Cookie Policy</Link></li>
            <li><Link href="/admin" className="hover:text-brand-400 text-slate-300 font-semibold flex items-center gap-1"><Lock className="w-3 h-3" /> Admin CMS Login</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
        <p>&copy; {new Date().getFullYear()} Palghar Khabar Digital Media. All rights reserved.</p>
        <p className="flex items-center gap-1 text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" /> Human Reviewed AI Editorial Pipeline
        </p>
      </div>
    </footer>
  );
}
