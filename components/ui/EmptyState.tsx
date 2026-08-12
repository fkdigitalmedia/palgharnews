import React from 'react';
import { Layers } from 'lucide-react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-3 font-sans">
      <Layers className="w-10 h-10 text-slate-600 mx-auto" />
      <h3 className="text-base font-bold text-white">{title}</h3>
      <p className="text-xs text-slate-400 max-w-sm mx-auto">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
