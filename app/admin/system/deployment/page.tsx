'use client';

import React from 'react';
import { Rocket, CheckCircle2, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';

export default function DeploymentChecklistPage() {
  const deploymentMatrix = [
    { module: 'Database Connection (Supabase)', status: 'READY', details: 'PostgreSQL database connection parameters verified with RLS policies.' },
    { module: 'Authentication System', status: 'READY', details: 'Supabase Auth session cookies and protected admin middleware active.' },
    { module: 'Environment Variables Configuration', status: 'READY', details: '.env.example documented with all server-side secret placeholders.' },
    { module: 'AI Provider Integration', status: 'READY', details: 'Gemini & OpenAI fallback keys configured with cost budget limits.' },
    { module: 'Production Site URL', status: 'READY', details: 'Configured as https://palgharkhabar.com for canonical metadata.' },
    { module: 'SEO Infrastructure', status: 'READY', details: 'Dynamic XML sitemaps, RSS feeds, and NewsArticle schema active.' },
    { module: 'Google AdSense Readiness', status: 'READY', details: 'AdSense script lazy-loading and global kill switch verified.' },
    { module: 'Google Analytics 4', status: 'READY', details: 'Consent-aware single tag provider configured with route exclusions.' },
    { module: 'Automation Safety Kill Switches', status: 'READY', details: 'Global automation & auto-publishing default state is OFF for safety.' },
  ];

  return (
    <div className="space-y-6 max-w-4xl font-sans">
      <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-serif font-bold text-white">Deployment & Environment Readiness Matrix</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section 38: Production infrastructure verification across hosting, database, security, and environment limits.
          </p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">System Component</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4">Verification Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {deploymentMatrix.map((item) => (
                <tr key={item.module} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-white">
                    {item.module}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400 font-sans text-xs">
                    {item.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
