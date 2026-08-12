import React from 'react';

export function Badge({
  children,
  variant = 'brand',
  className = '',
}: {
  children: React.ReactNode;
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'neutral';
  className?: string;
}) {
  const styles = {
    brand: 'bg-brand-950 text-brand-400 border-brand-800',
    success: 'bg-emerald-950 text-emerald-400 border-emerald-800',
    warning: 'bg-amber-950 text-amber-400 border-amber-800',
    danger: 'bg-red-950 text-red-400 border-red-800',
    neutral: 'bg-slate-800 text-slate-400 border-slate-700',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}
