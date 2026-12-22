import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function KpiCard({
  label,
  value,
  subtext,
  trend,
  trendPositive = true,
  icon: Icon,
  iconBg = 'bg-blue-50 text-blue-600',
  onClick,
}) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card-surface card-surface-hover p-5 text-left w-full ${
        onClick ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
            <Icon className="h-5 w-5" strokeWidth={2} />
          </div>
        )}
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500 truncate">{subtext}</span>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums shrink-0 ${
              trendPositive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {trendPositive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {trend}
          </span>
        )}
      </div>
    </Comp>
  );
}
