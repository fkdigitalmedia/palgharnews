import React from 'react';
import { Activity, CheckCircle, AlertTriangle, XCircle, Rss } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function FeedLogsPage() {
  const logs = [
    { id: 'log-101', source: 'TechCrunch RSS', status: 'SUCCESS', found: 12, imported: 4, duplicates: 8, skipped: 0, time: '10 mins ago' },
    { id: 'log-102', source: 'BBC World News', status: 'SUCCESS', found: 15, imported: 5, duplicates: 10, skipped: 0, time: '25 mins ago' },
    { id: 'log-103', source: 'Economic Times India', status: 'SUCCESS', found: 8, imported: 2, duplicates: 6, skipped: 0, time: '40 mins ago' },
  ];

  return (
    <div className="space-y-6 font-sans max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
          <Activity className="w-6 h-6 text-brand-400" /> RSS Feed Ingestion Logs
        </h1>
        <p className="text-xs text-slate-400">Complete audit log of automatic and manual feed fetches.</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-4">Source Channel</th>
              <th className="p-4">Status</th>
              <th className="p-4">Items Found</th>
              <th className="p-4">Imported</th>
              <th className="p-4">Duplicates</th>
              <th className="p-4 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-mono">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-800/40">
                <td className="p-4 font-sans font-bold text-white">{log.source}</td>
                <td className="p-4">
                  <Badge variant={log.status === 'SUCCESS' ? 'success' : 'danger'}>
                    {log.status}
                  </Badge>
                </td>
                <td className="p-4">{log.found}</td>
                <td className="p-4 text-emerald-400 font-bold">{log.imported}</td>
                <td className="p-4 text-amber-400">{log.duplicates}</td>
                <td className="p-4 text-right text-slate-400 font-sans">{log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
