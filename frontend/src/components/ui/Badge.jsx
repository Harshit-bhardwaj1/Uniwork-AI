import React from 'react';

const VARIANT_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  navy: 'bg-slate-900 text-white border-slate-900',
};

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles} ${className}`}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current opacity-80"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Active: 'emerald',
    'On Leave': 'amber',
    Probation: 'indigo',
  };
  return (
    <Badge variant={map[status] || 'neutral'} dot>
      {status}
    </Badge>
  );
}

export function SeverityBadge({ severity }) {
  const map = {
    Critical: 'rose',
    High: 'amber',
    Medium: 'blue',
    Low: 'neutral',
    Positive: 'emerald',
    Elevated: 'rose',
    Moderate: 'amber',
    Polish: 'teal',
  };
  return (
    <Badge variant={map[severity] || 'neutral'} dot>
      {severity}
    </Badge>
  );
}
