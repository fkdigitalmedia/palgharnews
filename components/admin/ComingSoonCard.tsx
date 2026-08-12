import React from 'react';
import { Clock, Shield } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export function ComingSoonCard({
  moduleName,
  phaseNumber,
  description,
}: {
  moduleName: string;
  phaseNumber: number;
  description: string;
}) {
  return (
    <Card className="max-w-2xl mx-auto my-8 text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-brand-950 border border-brand-800 flex items-center justify-center text-brand-400 mx-auto">
        <Clock className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <Badge variant="brand">PLANNED IN PHASE {phaseNumber}</Badge>
        <h2 className="text-2xl font-bold font-serif text-white pt-2">{moduleName}</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">{description}</p>
      </div>

      <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
        <Shield className="w-3.5 h-3.5 text-emerald-400" />
        <span>Phase 1 Foundation Active — Architectural placeholder reserved for clean integration</span>
      </div>
    </Card>
  );
}
