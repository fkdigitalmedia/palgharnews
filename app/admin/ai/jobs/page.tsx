import React from 'react';
import { Bot, CheckCircle, AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function AIJobsPage() {
  const jobs = [
    { id: 'job-501', article: 'TechCrunch RSS Article Ingestion', provider: 'OpenAI (Primary)', model: 'gpt-4o-mini', status: 'COMPLETED', tokens: '1,240', cost: '$0.0007', time: '12 mins ago' },
    { id: 'job-502', article: 'BBC World News Regional Bulletin', provider: 'Gemini (Fallback)', model: 'gemini-1.5-flash', status: 'COMPLETED', tokens: '1,890', cost: '$0.0004', time: '35 mins ago' },
    { id: 'job-503', article: 'Economic Times Financial Report', provider: 'DeepSeek (Fallback)', model: 'deepseek-chat', status: 'COMPLETED', tokens: '940', cost: '$0.0003', time: '1 hour ago' },
  ];

  return (
    <div className="space-y-6 font-sans max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-serif text-white flex items-center gap-2">
          <Bot className="w-6 h-6 text-brand-400" /> AI Execution Jobs & Audit Logs
        </h1>
        <p className="text-xs text-slate-400">Complete execution record of fact extraction, draft rewriting, and token costs.</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-4">Job ID</th>
              <th className="p-4">Target Article</th>
              <th className="p-4">Provider / Model</th>
              <th className="p-4">Status</th>
              <th className="p-4">Tokens</th>
              <th className="p-4">Cost</th>
              <th className="p-4 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-mono">
            {jobs.map((job) => (
              <tr key={job.id} className="hover:bg-slate-800/40">
                <td className="p-4 font-bold text-white">{job.id}</td>
                <td className="p-4 font-sans text-slate-200">{job.article}</td>
                <td className="p-4 text-brand-400">{job.provider} ({job.model})</td>
                <td className="p-4 font-sans">
                  <Badge variant={job.status === 'COMPLETED' ? 'success' : 'warning'}>
                    {job.status}
                  </Badge>
                </td>
                <td className="p-4 text-slate-300">{job.tokens}</td>
                <td className="p-4 text-emerald-400 font-bold">{job.cost}</td>
                <td className="p-4 text-right text-slate-400 font-sans">{job.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
