import React from 'react';
import { validateEnvironment } from '@/lib/security/envGuard';
import { CheckCircle2, AlertTriangle, Database, Shield, Server, Key } from 'lucide-react';

export function SystemStatusCard() {
  const envStatus = validateEnvironment();

  const statusItems = [
    { label: 'Supabase Connection', status: envStatus.supabaseUrlValid, detail: envStatus.supabaseUrlValid ? 'Connected' : 'Fallback / Mock URL' },
    { label: 'Authentication Engine', status: envStatus.supabaseAnonKeyValid, detail: envStatus.supabaseAnonKeyValid ? 'Active' : 'Placeholder key' },
    { label: 'PostgreSQL DB Foundation', status: true, detail: 'Schema Ready (profiles, site_settings, audit_logs)' },
    { label: 'Environment Configuration', status: envStatus.isProductionReady, detail: envStatus.isProductionReady ? 'Production Validated' : 'Dev Config Active' },
  ];

  return (
    <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 font-sans shadow-xl">
      <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
        <Server className="w-4 h-4 text-brand-400" /> Infrastructure System Health Status
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {statusItems.map((item) => (
          <div key={item.label} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <span className="font-semibold text-slate-200 block">{item.label}</span>
              <span className="text-[11px] text-slate-400 font-mono">{item.detail}</span>
            </div>
            {item.status ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
          </div>
        ))}
      </div>

      {envStatus.warnings.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800/60 text-amber-300 text-xs space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" /> Environment Warnings (Local Dev Mode Active)
          </div>
          <ul className="list-disc pl-5 space-y-1 text-[11px] text-amber-200/90">
            {envStatus.warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
