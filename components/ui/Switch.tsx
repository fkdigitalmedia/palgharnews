'use client';

import React from 'react';

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between font-sans">
      {(label || description) && (
        <div className="space-y-0.5">
          {label && <span className="block text-xs font-bold text-white">{label}</span>}
          {description && <span className="block text-[11px] text-slate-400">{description}</span>}
        </div>
      )}
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
          checked ? 'bg-brand-600' : 'bg-slate-800'
        }`}
      >
        <div
          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
