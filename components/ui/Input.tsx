'use client';

import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="space-y-1 w-full font-sans">
      {label && <label className="block text-xs font-semibold text-slate-300">{label}</label>}
      <input
        className={`w-full bg-slate-950 border ${
          error ? 'border-red-500' : 'border-slate-800'
        } rounded-xl p-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500 transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-[11px] text-red-400 font-medium">{error}</p>}
    </div>
  );
}
