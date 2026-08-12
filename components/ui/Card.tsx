import React from 'react';

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl ${className}`}>
      {children}
    </div>
  );
}
