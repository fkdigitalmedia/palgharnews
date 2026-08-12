import React from 'react';
import { ShieldCheck, History } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export default function AuditLogsPage() {
  const sampleLogs = [
    { id: 'log-1', action: 'SETTINGS_UPDATED', entity: 'site_settings', user: 'admin@palgharkhabar.com', time: 'Just now' },
    { id: 'log-2', action: 'USER_ROLE_CHANGED', entity: 'profiles', user: 'admin@palgharkhabar.com', time: '10 mins ago' },
    { id: 'log-3', action: 'LOGIN', entity: 'auth_session', user: 'admin@palgharkhabar.com', time: '1 hour ago' },
  ];

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-brand-400" /> Administrative Audit Trail
        </h1>
        <p className="text-xs text-slate-400">
          Security audit record tracking admin logons, role modifications, and global settings updates.
        </p>
      </div>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-3.5">Action Event</th>
              <th className="p-3.5">Entity Type</th>
              <th className="p-3.5">Initiating User</th>
              <th className="p-3.5 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {sampleLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-800/40">
                <td className="p-3.5 font-mono font-bold text-emerald-400">{log.action}</td>
                <td className="p-3.5 text-slate-200">{log.entity}</td>
                <td className="p-3.5 text-slate-400">{log.user}</td>
                <td className="p-3.5 text-right text-slate-400 font-mono">{log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
